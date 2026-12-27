import type { HtmlBlock } from "./htmlBlocks";
import { HTML_BLOCKS_BUSINESS } from "./htmlBlocksBusiness";
import { HTML_BLOCKS_EMAILS } from "./htmlBlocksEmails";
import { HTML_BLOCKS_PART_1 } from "./htmlBlocksPart1";
import { HTML_BLOCKS_PART_2 } from "./htmlBlocksPart2";

export const HTML_BLOCKS: HtmlBlock[] = [
  ...HTML_BLOCKS_BUSINESS,
  ...HTML_BLOCKS_EMAILS,
  ...HTML_BLOCKS_PART_1,
  ...HTML_BLOCKS_PART_2,
];

export {
  HTML_BLOCK_CATEGORIES,
  buildSnippetHtml,
  buildStandaloneHtml,
  getCategoryLabel,
  type HtmlBlock,
  type HtmlBlockCategory,
} from "./htmlBlocks";
