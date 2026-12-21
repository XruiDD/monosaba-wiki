"""Regression checks for the checked-in Wiki. No map or network required."""
import hashlib
import json
import unittest
from pathlib import Path

from tools.wiki_sync.common import parse_snbt_map
from tools.wiki_sync.domain import death_protection, item_enchantments, lore_combat_stats
from tools.wiki_sync.extract import magic_variant_key


PUBLIC = Path(__file__).resolve().parents[1] / "public"


def load(relative):
    return json.loads((PUBLIC / "data" / relative).read_text(encoding="utf-8"))


class WikiTests(unittest.TestCase):
    def test_namespaced_components(self):
        components = parse_snbt_map(
            '[minecraft:item_name={text:"镜子"},minecraft:enchantments={"demo:weapon/test":6}]', "="
        )
        self.assertEqual(components["item_name"], '{text:"镜子"}')
        self.assertEqual(item_enchantments(components), [{"id": "demo:weapon/test", "level": 6}])
        self.assertEqual(lore_combat_stats(["-4.0 🗡 | 0.5 ⌚ | 4.0 📏"])[:3], (-4, 0.5, 4))

    def test_give_paths_and_pool(self):
        self.assertEqual(magic_variant_key(Path("give/13/magic_c.mcfunction")), (13, "c"))
        self.assertEqual(magic_variant_key(Path("give/13/bow/bow_cast.mcfunction")), (None, None))
        pool = load("raw/magics.json")["randomPool"]
        magics = load("domain/magics.json")["records"]
        selected = {m["id"] for m in magics if m["profile"]["inRandomPool"]}
        self.assertEqual(selected, set(range(pool["min"], pool["max"] + 1)))
        for magic in magics:
            self.assertEqual([v["id"] for v in magic["variants"]], ["a", "b", "c"])
            a, b, c = magic["variants"]
            self.assertFalse(a["stats"]["unlockCondition"] or b["stats"]["unlockCondition"])
            self.assertIn(str(magic["profile"]["unlockValue"]), c["stats"]["unlockCondition"])

    def test_timing_and_states(self):
        magics = {m["id"]: m["variants"] for m in load("domain/magics.json")["records"]}
        self.assertEqual(magics[1][0]["stats"]["cooldownSeconds"], 0.3)
        self.assertEqual(magics[3][1]["stats"]["cooldownSeconds"], 45.5)
        self.assertEqual(magics[13][1]["stats"]["mpCost"], 40)
        self.assertEqual(magics[13][1]["stats"]["cooldownSeconds"], 90)
        items = {i["id"]: i for i in load("domain/items.json")["records"]}
        self.assertEqual(items["starless_night"]["stats"]["durability"], 16)
        self.assertEqual(items["nnk_rifle"]["categoryTag"], "远程")
        self.assertIn("蕴含魔法的镜子碎片", {i["name"] for i in items.values()})
        self.assertIn("180–400", " ".join(items["ceremonial_deactived"]["description"]))
        self.assertTrue(all("$(" not in i["id"] for i in items.values()))

    def test_melee_speed_and_use_time(self):
        items = {i["id"]: i for i in load("domain/items.json")["records"]}
        for key, speed, cooldown in [
            ("starless_night", 0.5, None), ("rapier", 1.8, 10),
            ("electric_baton__electric_baton_on", 4, 1), ("electric_baton__electric_baton_off", 4, 1),
        ]:
            self.assertEqual(items[key]["stats"]["attackSpeed"], speed)
            self.assertEqual(items[key]["stats"]["cooldownSeconds"], cooldown)
        self.assertEqual(items["nnk_rifle"]["stats"]["cooldownSeconds"], 1)
        for item in items.values():
            _, speed, reach, _ = lore_combat_stats(item["lore"])
            if reach is not None:
                self.assertEqual(item["stats"]["attackSpeed"], speed)
                if not item["singleUse"] and item["minecraft"]["cooldown"]:
                    self.assertEqual(item["stats"]["cooldownSeconds"], item["minecraft"]["cooldown"]["seconds"])
            duration = item["stats"]["consumeSeconds"]
            if duration is not None:
                self.assertGreater(duration, 0)
                self.assertLess(duration, 100, item["id"])
        self.assertEqual(items["umbrella"]["minecraft"]["consumable"]["consumeSeconds"], 32767)
        self.assertIsNone(items["umbrella"]["stats"]["consumeSeconds"])
        self.assertIn("缓降", items["umbrella"]["useHint"])

    def test_umbrella_sources_and_death_protection(self):
        items = {i["id"]: i for i in load("domain/items.json")["records"]}
        normal, special = items["umbrella"], items["decorated_umbrella"]
        self.assertNotEqual(normal["name"], special["name"])
        self.assertEqual(normal["recipeIds"], ["props_tiroaw:broken_umbrella_2"])
        self.assertEqual(special["recipeIds"], ["props_tiroaw:decorated_umbrella"])
        self.assertNotIn("deathProtection", normal)
        self.assertFalse(special["image"]["displayPlaceholder"])
        self.assertTrue(any(s["file"].endswith("/recipe/decorated_umbrella.json") for s in special["sources"]))
        for field, level in [("deathProtection", 2), ("craftedDeathProtection", 1)]:
            self.assertTrue(special[field]["clearsEffects"])
            self.assertEqual([(e["id"], e["level"], e["durationTicks"]) for e in special[field]["effects"]], [
                ("minecraft:invisibility", level, 200), ("minecraft:regeneration", 1, 200),
                ("minecraft:absorption", 2, 100),
            ])
        crystal = death_protection(items["end_crystal"]["minecraft"]["components"])
        self.assertEqual([e["level"] for e in crystal["effects"]], [2, 3, 1])

    def test_links(self):
        catalog = load("domain/catalog.json")
        for key, count in catalog["counts"].items():
            records = load("domain/" + key + ".json")["records"]
            self.assertEqual(len(records), count)
            self.assertEqual(len({r["id"] for r in records}), count)
        items = {i["id"]: i for i in load("domain/items.json")["records"]}
        guides = {e["id"] for e in load("domain/enchantments.json")["records"]}
        for item in items.values():
            for effect in item["enchantments"]:
                if not effect["id"].startswith("minecraft:"):
                    self.assertIn(effect["id"], guides)
        recipes = load("domain/recipes.json")["records"]
        for item in items.values():
            self.assertCountEqual(item["recipeIds"], [r["id"] for r in recipes if r["result"]["itemId"] == item["id"]])
        for recipe in recipes:
            self.assertIn(recipe["id"], items[recipe["result"]["itemId"]]["recipeIds"])
            for part in recipe["ingredients"]:
                if part.get("itemId"):
                    self.assertIn(part["itemId"], items)

    def test_file_integrity(self):
        for name in ("source-files", "resource-files"):
            for record in load(f"raw/{name}.json")["records"]:
                self.assertEqual(hashlib.sha256(record["content"].encode()).hexdigest(), record["sha256"], record["path"])
        for a in load("raw/resource-assets.json")["records"]:
            self.assertEqual(hashlib.sha256((PUBLIC / a["target"]).read_bytes()).hexdigest(), a["sha256"], a["target"])


if __name__ == "__main__":
    unittest.main()
