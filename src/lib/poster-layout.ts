import { posterDimensions } from './presets';
import type { PosterSettings } from './types';

export interface PosterText {
    text: string;
    x: number;
    y: number;
    size: number;
    weight: 400 | 600;
    maxWidth: number;
    opacity: number;
    align?: 'left' | 'center' | 'right';
}

export interface PosterRule {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    opacity?: number;
    width?: number;
    color?: 'text' | 'route';
}

export interface PosterLayout {
    width: number;
    height: number;
    map: { x: number; y: number; width: number; height: number };
    frame?: { x: number; y: number; width: number; height: number };
    texts: PosterText[];
    rules?: PosterRule[];
}

type TextMeasure = (value: string, size: number, weight: number) => number;

export const POSTER_FONT_FAMILY = '"Outfit Variable", sans-serif';

export function loadPosterFonts() {
    return Promise.all([
        document.fonts.load('400 20px "Outfit Variable"'),
        document.fonts.load('600 20px "Outfit Variable"'),
    ]);
}

function cleanText(text: string) {
    return text.replace(/\s+/g, ' ').trim();
}

function estimatedTextWidth(value: string, size: number) {
    return [...value].length * size * 0.52;
}

export function measurePosterText(context: CanvasRenderingContext2D | null): TextMeasure {
    return (value, size, weight) => {
        if (!context) return estimatedTextWidth(value, size);
        context.font = `${weight} ${size}px ${POSTER_FONT_FAMILY}`;
        return context.measureText(value).width;
    };
}

function sharedLineSize(lines: string[], size: number, maxWidth: number, weight: number, measure: TextMeasure) {
    return Math.min(size, ...lines.map((line) => size * maxWidth / Math.max(measure(line, size, weight), 1)));
}

function createTextAdder(texts: PosterText[], defaultMaxWidth: number, defaultAlign?: PosterText['align']) {
    return (
        text: string,
        x: number,
        y: number,
        size: number,
        weight: 400 | 600 = 400,
        maxWidth = defaultMaxWidth,
        opacity = 1,
        align = defaultAlign,
    ) => {
        const clean = cleanText(text);
        if (clean) texts.push({ text: clean, x, y, size, weight, maxWidth, opacity, ...(align ? { align } : {}) });
    };
}

function posterStats(settings: PosterSettings) {
    return [
        { value: settings.distance || '—', label: 'DISTANCE' },
        { value: settings.duration || '—', label: 'DURATION' },
        { value: settings.pace || '—', label: settings.paceLabel.toUpperCase() },
    ];
}

export function getPosterLayout(settings: PosterSettings, measure: TextMeasure = estimatedTextWidth): PosterLayout {
    if (settings.outputMode === 'share') return getShareLayout(settings, measure);
    const dimensions = posterDimensions(settings);
    const width = 1000;
    const height = width * dimensions.height / dimensions.width;
    const landscape = settings.orientation === 'landscape';
    const gallery = settings.template === 'gallery';
    const minimal = settings.template === 'minimal';

    const inset = gallery ? 90 : minimal ? 34 : 46;
    const mapHeight = height * (gallery
        ? (landscape ? 0.57 : 0.65)
        : minimal
            ? (landscape ? 0.665 : 0.775)
            : (landscape ? 0.61 : 0.725));
    const map = { x: inset, y: inset, width: width - inset * 2, height: mapHeight - inset };
    const frame = gallery
        ? { x: 60, y: 60, width: width - 120, height: map.height + 60 }
        : undefined;
    const captionTop = frame ? frame.y + frame.height : map.y + map.height;
    const captionInset = gallery ? 26 : minimal ? 22 : 24;
    const availableHeight = height - captionTop - captionInset - (gallery ? 34 : 28);
    const textWidth = width - inset * 2;
    const texts: PosterText[] = [];
    const rules: PosterRule[] = [];
    const align: PosterText['align'] = minimal ? 'left' : 'center';
    const anchorX = minimal ? inset : width / 2;
    const add = createTextAdder(texts, textWidth, align);

    const titleLines = wrapShareText(settings.title, minimal ? 34 : 32);
    const metadataLines = getMetadataLines(settings, 58);
    const headingSize = gallery ? 58 : minimal ? 52 : 56;
    const titleSize = sharedLineSize(titleLines, landscape ? headingSize * 0.78 : headingSize, textWidth, 600, measure);
    const metadataSize = sharedLineSize(metadataLines, landscape ? 25 : 28, textWidth, 400, measure);
    const valueSize = landscape ? 36 : 40;
    const labelSize = landscape ? 18 : 20;

    const hasHeader = titleLines.length > 0 || metadataLines.length > 0;
    const accentBlock = hasHeader && (gallery || minimal) ? (landscape ? 14 : 18) : 0;
    const titleHeight = titleLines.length ? titleSize * (1 + (titleLines.length - 1) * 1.12) : 0;
    const metadataHeight = metadataLines.length ? metadataSize * (1 + (metadataLines.length - 1) * 1.2) : 0;
    const metadataGap = titleHeight && metadataHeight ? (minimal ? 8 : 10) : 0;
    const statsGap = settings.showStats && hasHeader ? (landscape ? 26 : 32) : 0;
    const statsHeight = settings.showStats ? valueSize + 8 + labelSize : 0;
    const contentHeight = accentBlock + titleHeight + metadataGap + metadataHeight + statsGap + statsHeight;

    // Scale the whole caption together only when long copy must fit a short
    // landscape print. Ordinary captions keep the larger, readable type sizes.
    const scale = Math.min(1, availableHeight / Math.max(contentHeight + 8, 1));
    const leadingSpace = Math.min(gallery ? 28 : 22, Math.max(0, (availableHeight - (contentHeight + 8) * scale) / 2));
    let cursor = captionTop + captionInset + leadingSpace;

    if (gallery && hasHeader) {
        const barWidth = 54;
        rules.push({
            x1: width / 2 - barWidth / 2,
            y1: cursor + 4 * scale,
            x2: width / 2 + barWidth / 2,
            y2: cursor + 4 * scale,
            width: 2.5,
            opacity: 0.9,
            color: 'route',
        });
        cursor += accentBlock * scale;
    } else if (minimal && hasHeader) {
        const accentWidth = 64;
        const ruleY = cursor + 4 * scale;
        rules.push({
            x1: inset,
            y1: ruleY,
            x2: width - inset,
            y2: ruleY,
            width: 1,
            opacity: 0.14,
        });
        rules.push({
            x1: inset,
            y1: ruleY,
            x2: inset + accentWidth,
            y2: ruleY,
            width: 3,
            opacity: 0.92,
            color: 'route',
        });
        cursor += accentBlock * scale;
    }

    titleLines.forEach((line, index) => add(line, anchorX, cursor + titleSize * (1 + index * 1.12) * scale, titleSize * scale, 600));
    cursor += (titleHeight + metadataGap) * scale;
    metadataLines.forEach((line, index) => add(line, anchorX, cursor + metadataSize * (1 + index * 1.2) * scale, metadataSize * scale, 400, textWidth, gallery ? 0.74 : 0.78));
    cursor += (metadataHeight + statsGap) * scale;

    if (settings.showStats) {
        const stats = posterStats(settings);
        const ruleY = cursor - Math.round((landscape ? 13 : 16) * scale);
        if (hasHeader) {
            if (gallery) {
                const span = textWidth * 0.68;
                rules.push({ x1: width / 2 - span / 2, y1: ruleY, x2: width / 2 + span / 2, y2: ruleY, opacity: 0.16 });
            } else {
                rules.push({ x1: inset, y1: ruleY, x2: width - inset, y2: ruleY, opacity: minimal ? 0.13 : 0.18 });
            }
        }
        const columnWidth = textWidth / 3;
        stats.forEach((stat, index) => {
            const x = minimal
                ? inset + columnWidth * index
                : inset + columnWidth * (index + 0.5);
            const colMaxWidth = minimal ? columnWidth - 18 : columnWidth - 24;
            add(stat.value, x, cursor + valueSize * scale, valueSize * scale, 600, colMaxWidth, 1, align);
            add(stat.label, x, cursor + (valueSize + 8 + labelSize) * scale, labelSize * scale, 400, colMaxWidth, 0.64, align);
            if (!minimal && index < 2) {
                const dividerX = inset + columnWidth * (index + 1);
                rules.push({
                    x1: dividerX,
                    y1: cursor + 8 * scale,
                    x2: dividerX,
                    y2: cursor + (valueSize + 4 + labelSize) * scale,
                    opacity: gallery ? 0.11 : 0.14,
                });
            }
        });
    }
    return {
        width, height, map, texts, frame,
        ...(rules.length ? { rules } : {}),
    };
}

/** Balance long headings across a few lines instead of shrinking one long line. */
export function wrapShareText(text: string, charactersPerLine: number, maxLines = 2): string[] {
    const clean = cleanText(text);
    if (!clean) return [];
    const words = clean.split(' ');
    const lineCount = Math.min(maxLines, Math.ceil(clean.length / charactersPerLine), words.length);
    if (lineCount <= 1) return [clean];
    const lines: string[] = [];
    let remaining = words;
    while (lines.length < lineCount - 1) {
        const target = remaining.join(' ').length / (lineCount - lines.length);
        let length = 0;
        let count = 0;
        const maxWords = remaining.length - (lineCount - lines.length - 1);
        while (count < maxWords) {
            const nextLength = length + (count ? 1 : 0) + remaining[count].length;
            if (count > 0 && Math.abs(length - target) <= Math.abs(nextLength - target)) break;
            length = nextLength;
            count++;
        }
        lines.push(remaining.slice(0, count).join(' '));
        remaining = remaining.slice(count);
    }
    lines.push(remaining.join(' '));
    return lines;
}

function getMetadataLines(settings: PosterSettings, charactersPerLine: number, maxLines = 2) {
    const location = cleanText(settings.location);
    const date = settings.showDate ? cleanText(settings.date) : '';
    if (location && date) {
        const combined = `${location} · ${date}`;
        return combined.length <= charactersPerLine
            ? [combined]
            : [...wrapShareText(location, charactersPerLine, maxLines - 1), ...wrapShareText(date, charactersPerLine)];
    }
    return wrapShareText(location || date, charactersPerLine, maxLines);
}

function getShareLayout(settings: PosterSettings, measure: TextMeasure): PosterLayout {
    const dimensions = posterDimensions(settings);
    if (dimensions.width > dimensions.height) return getWideShareLayout(settings, measure);
    const width = 1000;
    const height = width * dimensions.height / dimensions.width;
    const story = settings.shareSize === 'story';
    const gallery = settings.template === 'gallery';
    const minimal = settings.template === 'minimal';
    const inset = gallery ? 62 : minimal ? 32 : 42;
    const frameInset = gallery ? 16 : 0;
    // Headings and statistics remain clear of Story controls; the map takes the
    // remaining space, including space released by hidden or empty details.
    const top = story ? 176 : inset;
    const bottom = height - (story ? 188 : inset);
    const textWidth = width - inset * 2;
    const texts: PosterText[] = [];
    const rules: PosterRule[] = [];
    const headerAlign: PosterText['align'] = gallery ? 'center' : 'left';
    const headerX = gallery ? width / 2 : inset;
    const add = createTextAdder(texts, textWidth, headerAlign);

    const titleLines = wrapShareText(settings.title, 34);
    const metadataLines = getMetadataLines(settings, 64);
    const hasHeader = titleLines.length > 0 || metadataLines.length > 0;
    const titleSize = sharedLineSize(titleLines, minimal ? 48 : gallery ? 52 : 52, textWidth, 600, measure);
    const metadataSize = sharedLineSize(metadataLines, 26, textWidth, 400, measure);
    let headerBottom = top;

    if (minimal && hasHeader) {
        rules.push({ x1: inset, y1: top + 2, x2: inset + 56, y2: top + 2, width: 3, opacity: 0.92, color: 'route' });
        headerBottom += 14;
    }

    titleLines.forEach((line, index) => {
        const y = headerBottom + titleSize + index * titleSize * 1.14;
        add(line, headerX, y, titleSize, 600);
        headerBottom = y + 8;
    });
    if (metadataLines.length) {
        const metadataTop = headerBottom + (titleLines.length ? 4 : 0);
        metadataLines.forEach((line, index) => {
            const y = metadataTop + metadataSize + index * metadataSize * 1.2;
            add(line, headerX, y, metadataSize, 400, textWidth, 0.72);
            headerBottom = y + 6;
        });
    }
    if (gallery && hasHeader) {
        rules.push({ x1: width / 2 - 26, y1: headerBottom + 10, x2: width / 2 + 26, y2: headerBottom + 10, width: 2.5, opacity: 0.88, color: 'route' });
        headerBottom += 16;
    }

    const mapBottom = settings.showStats ? bottom - 138 - frameInset : bottom - 36 - frameInset;
    const mapTop = headerBottom + (hasHeader ? (gallery ? 20 : 24) + frameInset : frameInset);
    const map = { x: inset, y: mapTop, width: textWidth, height: mapBottom - mapTop };
    if (settings.showStats) {
        const ruleY = bottom - 110;
        rules.push({ x1: inset, y1: ruleY, x2: width - inset, y2: ruleY, opacity: minimal ? 0.14 : 0.18 });
        const columnWidth = textWidth / 3;
        posterStats(settings).forEach((stat, index) => {
            const statAlign: PosterText['align'] = minimal ? 'left' : 'center';
            const x = minimal
                ? inset + columnWidth * index
                : inset + columnWidth * (index + 0.5);
            const colMax = minimal ? columnWidth - 18 : columnWidth - 28;
            add(stat.value, x, bottom - 58, 42, 600, colMax, 1, statAlign);
            add(stat.label, x, bottom - 28, 22, 400, colMax, 0.6, statAlign);
            if (!minimal && index < 2) {
                const dividerX = inset + columnWidth * (index + 1);
                rules.push({ x1: dividerX, y1: bottom - 82, x2: dividerX, y2: bottom - 24, opacity: 0.13 });
            }
        });
    }
    return {
        width, height, map, texts, rules,
        frame: gallery ? { x: inset - frameInset, y: mapTop - frameInset, width: map.width + frameInset * 2, height: map.height + frameInset * 2 } : undefined,
    };
}

function getWideShareLayout(settings: PosterSettings, measure: TextMeasure): PosterLayout {
    const dimensions = posterDimensions(settings);
    const width = 1000;
    const height = width * dimensions.height / dimensions.width;
    const gallery = settings.template === 'gallery';
    const minimal = settings.template === 'minimal';
    const inset = gallery ? 48 : 32;
    const captionX = 640;
    const captionWidth = width - captionX - 32;
    const titleLines = wrapShareText(settings.title, 21, 3);
    const metadataLines = getMetadataLines(settings, 30, 3);
    const titleSize = sharedLineSize(titleLines, minimal ? 36 : 40, captionWidth, 600, measure);
    const metadataSize = sharedLineSize(metadataLines, 22, captionWidth, 400, measure);
    const hasHeader = titleLines.length > 0 || metadataLines.length > 0;
    const hasCaptions = hasHeader || settings.showStats;
    const map = { x: inset, y: inset, width: hasCaptions ? 604 - inset : width - inset * 2, height: height - inset * 2 - 24 };
    const accentBlock = hasHeader && (minimal || gallery) ? 16 : 0;
    const titleLeading = titleSize * 1.15;
    const metadataLeading = metadataSize * 1.22;
    const titleHeight = titleLines.length ? titleSize + (titleLines.length - 1) * titleLeading : 0;
    const metadataHeight = metadataLines.length ? metadataSize + (metadataLines.length - 1) * metadataLeading : 0;
    const metadataGap = titleLines.length && metadataLines.length ? 12 : 0;
    const statsHeight = settings.showStats ? 190 : 0;
    const statsGap = statsHeight && hasHeader ? 26 : 0;
    const contentHeight = accentBlock + titleHeight + metadataGap + metadataHeight + statsGap + statsHeight;
    let cursor = Math.max(inset, (map.height - contentHeight) / 2 + map.y);
    const texts: PosterText[] = [];
    const rules: PosterRule[] = [];
    const add = createTextAdder(texts, captionWidth, 'left');

    if (accentBlock) {
        rules.push({
            x1: captionX,
            y1: cursor + 2,
            x2: captionX + (minimal ? 56 : 44),
            y2: cursor + 2,
            width: minimal ? 3 : 2.5,
            opacity: 0.9,
            color: 'route',
        });
        cursor += accentBlock;
    }

    titleLines.forEach((line, index) => add(line, captionX, cursor + titleSize + index * titleLeading, titleSize, 600));
    cursor += titleHeight + metadataGap;
    metadataLines.forEach((line, index) => add(line, captionX, cursor + metadataSize + index * metadataLeading, metadataSize, 400, captionWidth, 0.72));
    cursor += metadataHeight + statsGap;
    if (settings.showStats) {
        if (hasHeader) rules.push({ x1: captionX, y1: cursor - 12, x2: captionX + captionWidth, y2: cursor - 12 });
        posterStats(settings).forEach((stat, index) => {
            add(stat.value, captionX, cursor + 34 + index * 64, 34, 600);
            add(stat.label, captionX, cursor + 60 + index * 64, 19, 400, captionWidth, 0.6);
        });
    }
    return {
        width, height, map, texts, rules,
        frame: gallery ? { x: inset - 16, y: inset - 16, width: map.width + 32, height: map.height + 32 } : undefined,
    };
}

export function fittedTextSize(text: PosterText, measure: TextMeasure) {
    const actualWidth = measure(text.text, text.size, text.weight);
    return actualWidth > text.maxWidth ? text.size * text.maxWidth / actualWidth : text.size;
}

export function browserTextSize(text: PosterText, context: CanvasRenderingContext2D | null) {
    if (!context) return text.size;
    return fittedTextSize(text, measurePosterText(context));
}
