import imgProductStudio from "@/src/assets/images/lab_product_studio_1798356732482.jpg";
import imgUgcLifestyle from "@/src/assets/images/lab_ugc_lifestyle_1798356731951.jpg";
import imgEditorialFashion from "@/src/assets/images/lab_editorial_fashion_1798356732803.jpg";
import imgMacroLuxury from "@/src/assets/images/lab_macro_luxury_1798356732580.jpg";
import imgCinemaAction from "@/src/assets/images/lab_cinema_action_1798356733170.jpg";
import imgNewsBroadcast from "@/src/assets/images/lab_news_broadcast_1798356733687.jpg";
import imgDropshipAd from "@/src/assets/images/ecom_headphones_hero_1798318850388.jpg";
import imgBlogHero from "@/src/assets/images/stock_blog_workspace_1798306119831.jpg";
import imgMiniaturaViral from "@/src/assets/images/ecom_smartwatch_banner_1798318851492.jpg";
import imgUgcEcom from "@/src/assets/images/ecom_unboxing_flatlay_1798318852196.jpg";
import imgDocuRaw from "@/src/assets/images/news_press_conference_1798311703970.jpg";
import imgViralHook from "@/src/assets/images/ecom_sneaker_promo_1798318851180.jpg";
import imgCeramicsLook from "@/src/assets/images/stock_botanical_ceramics_1798306120053.jpg";
import imgSunsetReel from "@/src/assets/images/stock_reel_sunset_coast_1798306120460.jpg";

export type LabVisualKey =
  | "product-studio"
  | "dropship-ad"
  | "ugc-lifestyle"
  | "editorial-moda"
  | "news-cover"
  | "blog-hero"
  | "macro-lujo"
  | "miniatura-viral"
  | "cinema-action"
  | "ugc-ecom"
  | "docu-raw"
  | "viral-hook"
  | "ceramics-look"
  | "sunset-reel";

export const LAB_VISUAL_MAP: Record<LabVisualKey, { src: string; gradient: string }> = {
  "product-studio": {
    src: imgProductStudio,
    gradient: "from-[#9A7B56] via-[#4A3B2C] to-[#14110E]",
  },
  "dropship-ad": {
    src: imgDropshipAd,
    gradient: "from-[#D94E28] via-[#2A1B18] to-[#0D0E12]",
  },
  "ugc-lifestyle": {
    src: imgUgcLifestyle,
    gradient: "from-[#C89D72] via-[#594433] to-[#1A1613]",
  },
  "editorial-moda": {
    src: imgEditorialFashion,
    gradient: "from-[#8F6B43] via-[#2B241D] to-[#0E0F12]",
  },
  "news-cover": {
    src: imgNewsBroadcast,
    gradient: "from-[#2F5E8E] via-[#1B283A] to-[#0A0D14]",
  },
  "blog-hero": {
    src: imgBlogHero,
    gradient: "from-[#5A6775] via-[#262D35] to-[#101216]",
  },
  "macro-lujo": {
    src: imgMacroLuxury,
    gradient: "from-[#B57B4C] via-[#2C2019] to-[#0A0A0D]",
  },
  "miniatura-viral": {
    src: imgMiniaturaViral,
    gradient: "from-[#E05136] via-[#2E1E28] to-[#0D0F14]",
  },
  "cinema-action": {
    src: imgCinemaAction,
    gradient: "from-[#3D5266] via-[#1C2630] to-[#0A0D12]",
  },
  "ugc-ecom": {
    src: imgUgcEcom,
    gradient: "from-[#B88D68] via-[#47382D] to-[#141210]",
  },
  "docu-raw": {
    src: imgDocuRaw,
    gradient: "from-[#495569] via-[#1E242E] to-[#0C0E13]",
  },
  "viral-hook": {
    src: imgViralHook,
    gradient: "from-[#D44E32] via-[#3A221E] to-[#0F1015]",
  },
  "ceramics-look": {
    src: imgCeramicsLook,
    gradient: "from-[#7E8C75] via-[#2E362B] to-[#101410]",
  },
  "sunset-reel": {
    src: imgSunsetReel,
    gradient: "from-[#C4714A] via-[#3B282E] to-[#121015]",
  },
};

export function getLabVisual(key: string): { src: string; gradient: string } {
  return LAB_VISUAL_MAP[key as LabVisualKey] || LAB_VISUAL_MAP["product-studio"];
}
