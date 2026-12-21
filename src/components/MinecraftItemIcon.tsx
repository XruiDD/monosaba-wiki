import type { ImgHTMLAttributes, SyntheticEvent } from "react";
import {
  Activity, Bandage, Bot, BowArrow, Brush, Disc, Droplet, Droplets, Eclipse, Eye,
  Flower2, Footprints, Gavel, HandHeart, HeartCrack, HeartHandshake, HeartPulse,
  History, Hospital, Hourglass, Image, Magnet, Mail, MapPinCheck, Moon, Network,
  Orbit, PersonStanding, Pill, RadioTower, Repeat2, ScanLine, ScanSearch, Scroll,
  ScrollText, Send, Shell, Snowflake, Sparkles, Sun, Syringe, Target, VolumeX,
  Waves, WavesArrowUp, Wind, Zap, type LucideIcon,
} from "lucide-react";
import { iconUrl } from "../lib/iconUrl";
import type { WikiImage } from "../types/wiki";

// Distinct Wiki illustrations only for missing or unfinished pack artwork.
// Spell names, not model numbers, disambiguate shared models such as 15 and 10000.
const illustrations: Record<string, LucideIcon> = {
  hyacinth: Flower2, painkiller: Pill, master: Image,
  eastern_master_off: Moon, eastern_master_on: Sun, standing: PersonStanding,
  scroll: Scroll, activated_scroll: ScrollText, sucker: Disc,
  eye_of_prison_warden: Eye, gungnir: Target, resonance_laser: ScanLine,
  destructive_ai: Bot, stun_gun: Zap,
  循流: Repeat2, 溯流: History, 滞流: Hourglass,
  稳态锚: Magnet, 磁源锚: Orbit, 磁感应: RadioTower,
  疏导: HeartHandshake, 惧影: HeartCrack, 心域: HeartPulse,
  抚慰: HandHeart, 疗域: Hospital, 假性愈合: Bandage,
  驭血: Droplet, 汲血: Droplets, 注血: Syringe,
  鉴伤: ScanSearch, 察痕: Footprints, 有罪推定: Gavel,
  地址确认: MapPinCheck, 快速投递: Mail, 饱和投射: Send,
  凝弧: BowArrow, 雪祝: Snowflake, 霜舞: Wind,
  渊流: Waves, 涌动: WavesArrowUp, 梭游: Shell,
  挥毫: Brush, 两仪: Eclipse, 太虚: Sparkles,
  脉冲阵列: Activity, 数据跃迁: Network, 静默协议: VolumeX,
};

const FALLBACK_ICON = "assets/items/placeholder.png";

interface MinecraftItemIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  image?: WikiImage;
  label?: string;
}

/** Displays an icon produced from the Minecraft 1.21.10 item model. */
export function MinecraftItemIcon({ src, image, label, onError, loading = "lazy", decoding = "async", ...props }: MinecraftItemIconProps) {
  if (image?.displayPlaceholder) {
    const name = label || props.alt || "未绘制";
    const key = image.path.startsWith("assets/magics/")
      ? name.replace(/[^\p{Script=Han}]/gu, "")
      : image.path.split("/").pop()?.replace(/\.png$/, "") ?? "";
    const Illustration = illustrations[key];
    if (Illustration) {
      const title = name + " · Wiki 示意图，资源包暂无专用贴图";
      return <i className={"wiki-illustration " + (props.className || "")} title={title} role="img" aria-label={title}>
        <Illustration aria-hidden="true" strokeWidth={1.65}/>
      </i>;
    }
    const short = name.match(/[\p{Script=Han}A-Za-z0-9]/gu)?.slice(0, 2).join("") || "缺图";
    const hint = name + " · 资源包暂无专用贴图";
    return <b role="img" aria-label={hint} title={hint} className={"icon-initials " + (props.className || "")}>{short}</b>;
  }
  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event);
    const image = event.currentTarget;
    if (image.dataset.fallbackApplied === "true") return;
    image.dataset.fallbackApplied = "true";
    image.src = FALLBACK_ICON;
  };

  return <img {...props} src={(image ? iconUrl(image) : src) || FALLBACK_ICON} loading={loading} decoding={decoding} onError={handleError}/>;
}
