import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { MinecraftItemIcon } from "../components/MinecraftItemIcon";
import { protectionNotes } from "../data/itemEffects";
import { recipeLabel } from "../data/recipeLabels";
import { typeLabel } from "../data/constants";
import type { EnchantmentRecord, ItemRecord, LoreSegment, RecipeIngredient, RecipeRecord } from "../types/wiki";
import { CraftingGrid, ResultSlot, IngredientList } from "./Recipes";

const CATEGORY_ORDER = ["weapon", "equipment", "prop", "medical", "food", "material", "tool", "arcane", "clue", "accessory", "archive", "system", "other"];
const WEAPON_CATEGORY_TAG_ORDER = ["近战", "远程", "弹药", "魔法"];
const ALL_SUBCATEGORIES = "__all__";
const UNCATEGORIZED_SUBCATEGORY = "__none__";

const vanillaEnchantments: Record<string, string> = {
  "minecraft:binding_curse": "绑定诅咒", "minecraft:knockback": "击退",
  "minecraft:sharpness": "锋利", "minecraft:sweeping_edge": "横扫之刃", "minecraft:unbreaking": "耐久",
};

interface ItemsPageProps {
  onClose: () => void;
  enchantments: EnchantmentRecord[];
  items: ItemRecord[];
  recipes: RecipeRecord[];
  focus: string | null;
}

export default function ItemsPage({ onClose, items, recipes, enchantments, focus }: ItemsPageProps) {
  const guideRef = useRef<HTMLDetailsElement>(null);
  const guide = useMemo(() => new Map(enchantments.map((entry) => [entry.id, entry])), [enchantments]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [subcategoryFilter, setSubcategoryFilter] = useState(ALL_SUBCATEGORIES);
  const [pulse, setPulse] = useState<string | null>(null);
  const pulseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const selected = focus ? itemMap.get(focus) : undefined;
  const itemModelMap = useMemo(() => new Map(
    items.filter((item) => item.minecraft.itemModel).map((item) => [item.minecraft.itemModel as string, item]),
  ), [items]);
  const recipeMap = useMemo(() => new Map(recipes.map((recipe) => [recipe.id, recipe])), [recipes]);
  const recipesByIngredientItemId = useMemo(() => {
    const recipeMapByItem = new Map<string, RecipeRecord[]>();
    const collectInto = (ingredient: RecipeIngredient, itemIds: Set<string>) => {
      if (ingredient.itemId) itemIds.add(ingredient.itemId);
      ingredient.alternatives?.forEach((alternative) => collectInto(alternative, itemIds));
    };
    recipes.forEach((recipe) => {
      const itemIds = new Set<string>();
      recipe.ingredients.forEach((ingredient) => collectInto(ingredient, itemIds));
      itemIds.forEach((itemId) => recipeMapByItem.set(itemId, [...(recipeMapByItem.get(itemId) ?? []), recipe]));
    });
    return recipeMapByItem;
  }, [recipes]);

  useEffect(() => {
    if (!focus) return;
    if (guide.has(focus) && guideRef.current) {
      guideRef.current.open = true;
      setPulse(focus);
      if (pulseRef.current) clearTimeout(pulseRef.current);
      pulseRef.current = setTimeout(() => setPulse(null), 2400);
      const timer = setTimeout(() => document.getElementById(focus)?.scrollIntoView({ block: "center" }), 60);
      return () => clearTimeout(timer);
    }
    const target = items.find((item) => item.id === focus);
    if (!target) return;
    if (!document.querySelector('[data-item-id="' + CSS.escape(focus) + '"]')) {
      setTypeFilter("all");
      setSubcategoryFilter(ALL_SUBCATEGORIES);
    }
    setPulse(focus);
    const timer = setTimeout(() => {
      document.querySelector(`[data-item-id="${CSS.escape(focus)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
    if (pulseRef.current) clearTimeout(pulseRef.current);
    pulseRef.current = setTimeout(() => setPulse(null), 2400);
    return () => clearTimeout(timer);
  }, [focus, items, guide]);

  const categories = useMemo(() => {
    const present = new Set(items.map((item) => item.category));
    return [
      { id: "all", label: "全部" },
      ...CATEGORY_ORDER.filter((id) => present.has(id)).map((id) => ({ id, label: typeLabel(id) })),
      ...[...present].filter((id) => !CATEGORY_ORDER.includes(id)).map((id) => ({ id, label: typeLabel(id) })),
    ];
  }, [items]);
  const counts = useMemo(() => Object.fromEntries(categories.map((category) => [
    category.id,
    category.id === "all" ? items.length : items.filter((item) => item.category === category.id).length,
  ])), [categories, items]);
  const subcategories = useMemo(() => {
    if (typeFilter === "all") return [];
    const categoryItems = items.filter((item) => item.category === typeFilter);
    const countsByName = new Map<string, number>();
    let unclassifiedCount = 0;
    for (const item of categoryItems) {
      if (item.categoryTag) {
        countsByName.set(item.categoryTag, (countsByName.get(item.categoryTag) ?? 0) + 1);
      } else {
        unclassifiedCount += 1;
      }
    }
    if (countsByName.size + Number(unclassifiedCount > 0) <= 1) return [];
    const orderedTags = [...countsByName].sort(([left], [right]) => {
      if (typeFilter !== "weapon") return left.localeCompare(right, "zh-CN");
      return WEAPON_CATEGORY_TAG_ORDER.indexOf(left) - WEAPON_CATEGORY_TAG_ORDER.indexOf(right);
    });
    return [
      { id: ALL_SUBCATEGORIES, label: `全部${typeLabel(typeFilter)}`, count: categoryItems.length },
      ...orderedTags.map(([name, count]) => ({ id: name, label: name, count })),
      ...(unclassifiedCount ? [{ id: UNCATEGORIZED_SUBCATEGORY, label: "其他", count: unclassifiedCount }] : []),
    ];
  }, [items, typeFilter]);
  const categoryFiltered = typeFilter === "all" ? items : items.filter((item) => item.category === typeFilter);
  const filtered = subcategoryFilter === ALL_SUBCATEGORIES
    ? categoryFiltered
    : categoryFiltered.filter((item) => subcategoryFilter === UNCATEGORIZED_SUBCATEGORY
      ? !item.categoryTag
      : item.categoryTag === subcategoryFilter);

  return (
    <div>
      <div className="page-head">
        <div className="page-kicker">卷 · 壹 · ITEMS ARCHIVE</div>
        <h1 className="page-title">道具大全</h1>
        <p className="page-dek">
          收录 {items.length} 件物品及不同使用状态。点开武器可查初始附魔、等级与效果。攻速取自武器面板，冷却按秒显示。附魔与状态会改变实战表现。线条图标为 Wiki 示意图。
        </p>
        <div className="warden-quote">「随身物品不止是你的，也是将来指向你的证物。」— 典狱长</div>
      </div>

      <details className="enchantment-guide" ref={guideRef}>
        <summary className="serif">武器附魔图鉴 · {enchantments.length} 种</summary>
        <div className="items-grid">
          {enchantments.map((entry) => (
            <article key={entry.id} id={entry.id} className={pulse === entry.id ? "card focus-pulse" : "card"}>
              <h2 className="item-name serif">{entry.name} <span className="chip">最高 {entry.maxLevel} 级</span></h2>
              <p>{entry.description}</p>
            </article>
          ))}
        </div>
      </details>
      <div className="filters">
        {categories.map((category) => (
          <button key={category.id} className={`filter-btn ${typeFilter === category.id ? "active" : ""}`} onClick={() => {
            setTypeFilter(category.id);
            setSubcategoryFilter(ALL_SUBCATEGORIES);
          }}>
            {category.label} <span className="faint">· {counts[category.id]}</span>
          </button>
        ))}
      </div>

      {subcategories.length > 0 && (
        <div className="filters" aria-label="道具子分类">
          {subcategories.map((subcategory) => (
            <button key={subcategory.id} className={`filter-btn ${subcategoryFilter === subcategory.id ? "active" : ""}`} onClick={() => setSubcategoryFilter(subcategory.id)}>
              {subcategory.label} <span className="faint">· {subcategory.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="items-grid">
        {filtered.map((item) => (
          <button key={item.id} data-item-id={item.id} className={`item-card card ${pulse === item.id ? "focus-pulse" : ""}`} onClick={() => { window.location.hash = "items/" + encodeURIComponent(item.id); }}>
            <div className="corner tl"/><div className="corner tr"/><div className="corner bl"/><div className="corner br"/>
            <div className="flex gap-16" style={{ alignItems: "flex-start" }}>
              <ItemIcon item={item}/>
              <div style={{ flex: 1, textAlign: "left" }}>
                <div className="item-name serif">{item.name}</div>
                <div className="flex gap-4 mt-8" style={{ flexWrap: "wrap" }}>
                  <span className="chip">{item.subcategory || typeLabel(item.category)}</span>
                  {item.manualTags?.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
                  {item.singleUse && <span className="chip">一次性</span>}
                  {item.recipeIds.length > 0 && <span className="chip">可合成</span>}
                  {recipesByIngredientItemId.has(item.id) && item.category !== "material" && <span className="chip">材料</span>}
                  <TimingChips item={item}/>
                  {item.stats.durability != null && <span className="chip">耐久 {item.stats.durability}</span>}
                  {item.stats.nutrition != null && <span className="chip">饥饿 {item.stats.nutrition}</span>}
                  {item.stats.saturation != null && <span className="chip">饱和 {item.stats.saturation}</span>}
                  {item.stats.damage != null && <span className="chip">基础伤害 {item.stats.damage}</span>}
                  {item.stats.attackRange != null && <span className="chip">攻击距离 {item.stats.attackRange}</span>}
                </div>
                <ItemDescription item={item} className="item-lore"/>
              </div>
            </div>
          </button>
        ))}
      </div>
      {selected && (
        <ItemModal key={selected.id}
          item={selected}
          guide={guide}
          recipes={selected.recipeIds.flatMap((recipeId) => {
            const recipe = recipeMap.get(recipeId);
            return recipe ? [recipe] : [];
          })}
          ingredientRecipes={recipesByIngredientItemId.get(selected.id) ?? []}
          itemMap={itemMap}
          itemModelMap={itemModelMap}
          onClose={onClose}
        />
      )}
    </div>
  );
}

function TimingChips({ item }: { item: ItemRecord }) {
  const { attackSpeed, cooldownSeconds, activeCooldownSeconds } = item.stats;
  const label = item.minecraft.cooldown?.group === "energy_props" && item.id.startsWith("electric_baton__")
    ? "开关冷却" : activeCooldownSeconds != null ? "主动冷却" : "冷却";
  return <>
    {attackSpeed != null && <span className="chip">攻速 {attackSpeed}</span>}
    {cooldownSeconds != null && <span className="chip">{label} {cooldownSeconds} 秒</span>}
  </>;
}

function ItemIcon({ item, large = false }: { item: ItemRecord; large?: boolean }) {
  return (
    <div className={`icon-frame ${large ? "lg" : ""}`}>
      <MinecraftItemIcon image={item.image} className="pixel" alt={item.name}/>
    </div>
  );
}

const LORE_SPRITES: Record<string, { src: string; label: string }> = {
  "minecraft:mob_effect/speed": {
    src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASBAMAAACk4JNkAAAAIVBMVEUAAADq6urCwsKtUk1jYmKLODNQUFBmJSFNFxM7DQokCAUELoaMAAAAAXRSTlMAQObYZgAAAHxJREFUeNpjwA7Y2FwyOmCc1vAGBgYmJkXBjunGFSABrtbwzuBQoCDD0smmlaXhINbiqaYV0ysmgGQjQ8NndDIwJKR4RZZWdE5gAIHlIDkIa0Z5JYipIKBYWR5ayQACXJWtppEQVvvMzplAaTYWtxWlpuETIIKrVq1CchwAXmAjnjA2VFIAAAAASUVORK5CYII=",
    label: "移动速度",
  },
};

function LorePart({ segment }: { segment: LoreSegment }) {
  if (segment.type === "text") return segment.text;
  const presentation = LORE_SPRITES[segment.sprite];
  const title = `${presentation?.label ?? segment.sprite} · ${segment.atlas}/${segment.sprite}`;
  if (presentation) {
    return <img className="lore-sprite" src={presentation.src} alt={presentation.label} title={title}/>;
  }
  return (
    <span
      className="lore-sprite"
      role="img"
      aria-label={segment.sprite}
      title={title}
    >
      ◈
    </span>
  );
}

function ItemDescription({ item, className, style }: { item: ItemRecord; className?: string; style?: CSSProperties }) {
  const richLines = new Map(item.descriptionRich.map((line) => [line.line, line.segments]));
  return (
    <p className={className} style={style}>
      {item.description.length === 0 ? "—" : item.description.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {(richLines.get(lineIndex) ?? [{ type: "text" as const, text: line }]).map((segment, segmentIndex) => (
            <LorePart segment={segment} key={segmentIndex}/>
          ))}
          {lineIndex < item.description.length - 1 && <br/>}
        </Fragment>
      ))}
    </p>
  );
}

interface ItemModalProps {
  guide: Map<string, EnchantmentRecord>;
  item: ItemRecord;
  recipes: RecipeRecord[];
  ingredientRecipes: RecipeRecord[];
  itemMap: Map<string, ItemRecord>;
  itemModelMap: Map<string, ItemRecord>;
  onClose: () => void;
}

function ItemModal({ item, guide, recipes, ingredientRecipes, itemMap, itemModelMap, onClose }: ItemModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const restoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      // When the global palette is above the item, only the top dialog handles the key.
      if (document.querySelector(".palette-backdrop")) return;
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && modalRef.current) {
        const focusable = [...modalRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])")]
          .filter((element) => element.offsetParent !== null);
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first && last) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last && first) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocus?.focus();
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-label={`${item.name} 道具详情`} onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} className="modal-close" aria-label="关闭道具详情" onClick={onClose}>×</button>
        <div className="flex gap-20 mb-16" style={{ alignItems: "flex-start" }}>
          <ItemIcon item={item} large/>
          <div style={{ flex: 1 }}>
            <div className="page-kicker">
              {[...new Set([typeLabel(item.category), item.subcategory].filter(Boolean))].join(" · ")}
            </div>
            <h2 className="serif" style={{ fontSize: 32, margin: "6px 0 10px" }}>{item.name}</h2>
            <div className="flex gap-4" style={{ flexWrap: "wrap" }}>
              {item.manualTags?.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
              {item.singleUse && <span className="chip">一次性</span>}
              <TimingChips item={item}/>
              {item.image.displayPlaceholder && <span className="chip">Wiki 示意图</span>}
              {item.minecraft.maxStackSize != null && <span className="chip">堆叠上限 {item.minecraft.maxStackSize}</span>}
              {item.stats.consumeSeconds != null && <span className="chip">使用 {item.stats.consumeSeconds} 秒</span>}
              {item.stats.durability != null && <span className="chip">耐久 {item.stats.durability}</span>}
              {item.stats.nutrition != null && <span className="chip">饥饿 {item.stats.nutrition}</span>}
              {item.stats.saturation != null && <span className="chip">饱和 {item.stats.saturation}</span>}
              {item.stats.damage != null && <span className="chip">基础伤害 {item.stats.damage}</span>}
              {item.stats.attackRange != null && <span className="chip">攻击距离 {item.stats.attackRange}</span>}
              {recipes.length > 0 && <span className="chip accent">可合成</span>}
              {ingredientRecipes.length > 0 && item.category !== "material" && <span className="chip">材料</span>}
            </div>
          </div>
        </div>
        {item.enchantments.length > 0 && (
          <>
            <div className="divider">初始附魔</div>
            {item.enchantments.map(({ id, level }) => (
              <div className="enchantment-detail" key={id}>
                <strong className="serif">{guide.get(id)?.name ?? vanillaEnchantments[id] ?? id} · {level} 级</strong>
                {guide.has(id) && <p>{guide.get(id)?.description}</p>}
              </div>
            ))}
          </>
        )}
        {item.useHint && <p className="item-use-hint">{item.useHint}</p>}
        {item.deathProtection && (
          <section className="item-protection">
            <h3 className="serif">死亡保护</h3>
            <p>抵挡致命伤害时触发以下效果。</p>
            {protectionNotes(item).map((line) => <p key={line}>{line}</p>)}
            {item.image.compatibilityFallback?.target === "manosaba:umbrella" && (
              <p className="muted">图标采用合成配方指定的雨伞模型。资源包未提供命令发放版的专用模型。</p>
            )}
          </section>
        )}
        <div className="divider">道具描述</div>
        <ItemDescription item={item} className="serif" style={{ fontSize: 17, lineHeight: 1.9, whiteSpace: "pre-line" }}/>
        {recipes.length > 0 && (
          <>
            <div className="divider">合成配方</div>
            <div className="item-modal-recipes">
              {recipes.map((recipe) => (
                <ItemModalRecipe recipe={recipe} itemMap={itemMap} itemModelMap={itemModelMap} key={recipe.id}/>
              ))}
            </div>
          </>
        )}
        {ingredientRecipes.length > 0 && (
          <>
            <div className="divider">可用于合成</div>
            <div className="item-modal-recipes">
              {ingredientRecipes.map((recipe) => (
                <ItemModalRecipe recipe={recipe} itemMap={itemMap} itemModelMap={itemModelMap} key={recipe.id}/>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ItemModalRecipe({ recipe, itemMap, itemModelMap }: {
  recipe: RecipeRecord;
  itemMap: Map<string, ItemRecord>;
  itemModelMap: Map<string, ItemRecord>;
}) {
  const resultItem = recipe.result?.itemId ? itemMap.get(recipe.result.itemId) : undefined;
  const resultName = recipe.result?.name || resultItem?.name || recipe.id;
  return (
    <section className="item-modal-recipe">
      <div className="page-kicker">{recipeLabel(recipe.type)}{recipe.stageLabel ? ` · ${recipe.stageLabel}` : ""}</div>
      <div className="item-modal-recipe-name serif">
        {resultItem
          ? <a className="recipe-result-name-link" href={`#items/${encodeURIComponent(resultItem.id)}`}>{resultName}</a>
          : resultName}
      </div>
      <IngredientList recipe={recipe} itemMap={itemMap} itemModelMap={itemModelMap}/>
      <div className="recipe-workbench item-modal-workbench">
        <CraftingGrid recipe={recipe} itemMap={itemMap} itemModelMap={itemModelMap}/>
        <span className="recipe-arrow" aria-hidden="true">→</span>
        <ResultSlot recipe={recipe} item={resultItem}/>
      </div>
    </section>
  );
}
