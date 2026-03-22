import PptxGenJS from 'pptxgenjs';
import { PresentationOutline } from './ai';

export async function generatePptx(outline: PresentationOutline): Promise<void> {
  const pptx = new PptxGenJS();

  // Define Master Slides
  pptx.defineSlideMaster({
    title: 'TITLE_SLIDE',
    background: { color: '1A365D' }, // Dark blue background
    objects: [
      { rect: { x: 0, y: 0, w: '100%', h: '100%', fill: { color: '1A365D' } } },
      // Decorative element
      { rect: { x: 0, y: '85%', w: '100%', h: '15%', fill: { color: '2B6CB0' } } },
    ],
  });

  pptx.defineSlideMaster({
    title: 'CONTENT_SLIDE',
    background: { color: 'FFFFFF' },
    objects: [
      // Header bar
      { rect: { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: '1A365D' } } },
      // Footer bar
      { rect: { x: 0, y: '95%', w: '100%', h: '5%', fill: { color: 'E2E8F0' } } },
      { text: { text: 'EduSlide AI Generated', options: { x: 0.5, y: '96%', w: 3, h: 0.2, fontSize: 10, color: '718096' } } },
      { text: { text: 'Slide', options: { x: '90%', y: '96%', w: 1, h: 0.2, fontSize: 10, color: '718096', align: 'right' } } },
    ],
  });

  // 1. Title Slide
  const titleSlide = pptx.addSlide({ masterName: 'TITLE_SLIDE' });
  titleSlide.addText(outline.title, {
    x: 1,
    y: 2,
    w: '80%',
    h: 1.5,
    fontSize: 44,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
    valign: 'middle',
  });
  if (outline.subtitle) {
    titleSlide.addText(outline.subtitle, {
      x: 1,
      y: 3.5,
      w: '80%',
      h: 1,
      fontSize: 24,
      color: 'E2E8F0',
      align: 'center',
      valign: 'top',
    });
  }

  // 2. Content Slides
  for (const slideData of outline.slides) {
    const slide = pptx.addSlide({ masterName: 'CONTENT_SLIDE' });

    // Add Title
    slide.addText(slideData.title, {
      x: 0.5,
      y: 0.2,
      w: '90%',
      h: 0.8,
      fontSize: 32,
      bold: true,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
    });

    // Add Content (Bullet points)
    if (slideData.points && slideData.points.length > 0) {
      const textItems = slideData.points.map((point) => ({
        text: point,
        options: { bullet: true, breakLine: true },
      }));

      slide.addText(textItems, {
        x: 0.5,
        y: 1.5,
        w: '90%',
        h: '75%',
        fontSize: 24,
        color: '2D3748',
        align: 'left',
        valign: 'top',
        lineSpacing: 36,
      });
    }

    // Add Notes
    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }
  }

  // Save the file
  await pptx.writeFile({ fileName: `${outline.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.pptx` });
}
