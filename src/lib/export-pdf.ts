import { PDFDocument, rgb, type PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { browserTextSize, fittedTextSize, POSTER_FONT_FAMILY, type PosterLayout } from './poster-layout';
import { paperDimensions } from './presets';
import type { PosterSettings } from './types';

function hexRgb(color: string) {
    return rgb(parseInt(color.slice(1, 3), 16) / 255, parseInt(color.slice(3, 5), 16) / 255, parseInt(color.slice(5, 7), 16) / 255);
}

async function fetchFonts() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
        return await Promise.all(['Outfit-Regular.ttf', 'Outfit-SemiBold.ttf'].map(async (name) => {
            const response = await fetch(`${import.meta.env.BASE_URL}fonts/${name}`, { signal: controller.signal });
            if (!response.ok) throw new Error('The print fonts could not load. Refresh the page and try again.');
            return response.arrayBuffer();
        }));
    } finally { clearTimeout(timer); }
}

export async function createPdf(
    mapCanvas: HTMLCanvasElement,
    layout: PosterLayout,
    settings: PosterSettings,
    dpi: number,
    measureContext: CanvasRenderingContext2D | null,
    toBlob: (canvas: HTMLCanvasElement) => Promise<Blob>,
) {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const [regularBytes, boldBytes] = await fetchFonts();
    const regular = await doc.embedFont(regularBytes, { subset: true });
    const bold = await doc.embedFont(boldBytes, { subset: true });
    const regularCharacters = new Set(regular.getCharacterSet());
    const boldCharacters = new Set(bold.getCharacterSet());
    const dimensions = paperDimensions(settings);
    const pageWidth = dimensions.widthMm / 25.4 * 72;
    const pageHeight = dimensions.heightMm / 25.4 * 72;
    const unit = pageWidth / layout.width;
    const page = doc.addPage([pageWidth, pageHeight]);
    page.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: hexRgb(settings.colors.background) });
    const mapBlob = await toBlob(mapCanvas);
    const image = await doc.embedPng(await mapBlob.arrayBuffer());
    page.drawImage(image, {
        x: layout.map.x * unit,
        y: pageHeight - (layout.map.y + layout.map.height) * unit,
        width: layout.map.width * unit,
        height: layout.map.height * unit,
    });
    if (layout.frame) {
        page.drawRectangle({
            x: layout.frame.x * unit,
            y: pageHeight - (layout.frame.y + layout.frame.height) * unit,
            width: layout.frame.width * unit,
            height: layout.frame.height * unit,
            borderWidth: 1.1 * unit,
            borderColor: hexRgb(settings.colors.text),
            borderOpacity: 0.22,
            opacity: 0,
        });
    }
    for (const rule of layout.rules ?? []) {
        page.drawLine({
            start: { x: rule.x1 * unit, y: pageHeight - rule.y1 * unit },
            end: { x: rule.x2 * unit, y: pageHeight - rule.y2 * unit },
            thickness: (rule.width ?? 1) * unit,
            color: hexRgb(rule.color === 'route' ? settings.colors.route : settings.colors.text),
            opacity: rule.opacity ?? 0.18,
        });
    }
    for (const text of layout.texts) {
        const font: PDFFont = text.weight === 600 ? bold : regular;
        const characters = text.weight === 600 ? boldCharacters : regularCharacters;
        const supported = [...text.text].every((character) => characters.has(character.codePointAt(0)!));
        if (!supported) {
            // Keep browser fallback glyphs (such as emoji and CJK) visible in print.
            // Supported captions stay native PDF text; only this line is an image.
            const fittedSize = browserTextSize(text, measureContext);
            const pixelsPerUnit = unit * dpi / 72;
            const caption = document.createElement('canvas');
            caption.width = Math.ceil(text.maxWidth * pixelsPerUnit);
            caption.height = Math.ceil(fittedSize * 2.4 * pixelsPerUnit);
            const context = caption.getContext('2d');
            if (!context) throw new Error('Your browser could not render the print caption. Try exporting again.');
            const baseline = fittedSize * 1.5 * pixelsPerUnit;
            context.font = `${text.weight} ${fittedSize * pixelsPerUnit}px ${POSTER_FONT_FAMILY}`;
            context.textAlign = text.align === 'left' ? 'left' : text.align === 'right' ? 'right' : 'center';
            context.fillStyle = settings.colors.text;
            const drawX = text.align === 'left' ? 0 : text.align === 'right' ? caption.width : caption.width / 2;
            context.fillText(text.text, drawX, baseline);
            try {
                const captionImage = await doc.embedPng(await (await toBlob(caption)).arrayBuffer());
                const captionWidth = caption.width / pixelsPerUnit * unit;
                const captionHeight = caption.height / pixelsPerUnit * unit;
                const offsetX = text.align === 'left' ? 0 : text.align === 'right' ? captionWidth : captionWidth / 2;
                page.drawImage(captionImage, {
                    x: text.x * unit - offsetX,
                    y: pageHeight - text.y * unit - (caption.height - baseline) / pixelsPerUnit * unit,
                    width: captionWidth, height: captionHeight, opacity: text.opacity,
                });
            } finally { caption.width = 1; caption.height = 1; }
            continue;
        }
        const size = fittedTextSize(text, (value, fontSize) => font.widthOfTextAtSize(value, fontSize)) * unit;
        const textWidth = font.widthOfTextAtSize(text.text, size);
        const offsetX = text.align === 'left' ? 0 : text.align === 'right' ? textWidth : textWidth / 2;
        page.drawText(text.text, {
            x: text.x * unit - offsetX,
            y: pageHeight - text.y * unit,
            size, font, color: hexRgb(settings.colors.text), opacity: text.opacity,
        });
    }
    doc.setTitle(settings.title || 'My route');
    doc.setSubject(`${settings.location || 'GPX route'} · ${dimensions.widthMm} × ${dimensions.heightMm} mm · ${dpi} DPI map`);
    doc.setCreator('Waymark');
    const bytes = await doc.save();
    return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
}
