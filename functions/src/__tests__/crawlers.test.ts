import { describe, expect, it } from 'vitest';
import { DomainError } from '../domain/errors/DomainError';
import { BananaCifrasCrawler } from '../infrastructure/crawlers/BananaCifrasCrawler';
import { CifraClubCrawler } from '../infrastructure/crawlers/CifraClubCrawler';

describe('CifraClubCrawler & BananaCifrasCrawler', (): void => {
  it('parses CifraClub HTML into ChordPro stanzas, title, and musical key', async (): Promise<void> => {
    const sampleHtml = `
      <!doctype html>
      <html>
        <head>
          <meta property="og:title" content="Digno É o Senhor - Aline Barros - Cifra Club" />
        </head>
        <body>
          <button aria-label="Diminuir tom">-</button>
          <span><p>G</p></span>
          <button aria-label="Aumentar tom">+</button>
          <pre><div class="kvMV">\u200B[Intro] <b data-chord-name="Am">Am</b>  <b data-chord-name="G/B">G/B</b>  <b data-chord-name="C">C</b>
</div><div class="kvMV">\u200B
\u200B[Primeira Parte]
\u200B
</div><div class="kvMV">\u200B              <b data-chord-name="C">C</b>      <b data-chord-name="G/B">G/B</b>
\u200BGraças eu te dou pai
</div><div class="kvMV">\u200B
\u200B[Refrão]
\u200B
</div><div class="kvMV">\u200B<b data-chord-name="G">G</b>            <b data-chord-name="D/F#">D/F#</b>
\u200BDigno é o Senhor
</div><span class="tablatura">E|---3---|</span></pre>
        </body>
      </html>
    `;

    const crawler = new CifraClubCrawler(async () => ({
      status: 200,
      html: sampleHtml,
    }));

    expect(crawler.canHandle('www.cifraclub.com.br')).toBe(true);
    expect(crawler.canHandle('www.bananacifras.com')).toBe(false);

    const result = await crawler.crawl('https://www.cifraclub.com.br/aline-barros/digno-o-senhor--/');
    expect(result.source).toBe('cifraclub');
    expect(result.title).toBe('Digno É o Senhor - Aline Barros');
    expect(result.key).toBe('G');
    expect(result.stanzas).toEqual([
      {
        type: 'intro',
        lines: ['[Am] [G/B] [C]'],
      },
      {
        type: 'verse',
        lines: ['Graças eu te d[C]ou pai [G/B]'],
      },
      {
        type: 'chorus',
        lines: ['[G]Digno é o Sen[D/F#]hor'],
      },
    ]);
  });

  it('parses BananaCifras HTML into ChordPro stanzas and musical key', async (): Promise<void> => {
    const bananaHtml = `
      <html>
        <head><title>A Ele a Glória - Diante do Trono | Banana Cifras</title></head>
        <body>
          <div>Tom: <span>Em</span></div>
          <pre>
[Intro] <b>Em</b> <b>C</b> <b>D</b>

<b>Em</b>                 <b>C</b>
Porque Dele e por Ele
<b>D</b>                  <b>Em</b>
Para Ele são todas as coisas
          </pre>
        </body>
      </html>
    `;

    const crawler = new BananaCifrasCrawler(async () => ({
      status: 200,
      html: bananaHtml,
    }));

    expect(crawler.canHandle('www.bananacifras.com')).toBe(true);
    expect(crawler.canHandle('bananacifras.com.br')).toBe(true);

    const result = await crawler.crawl('https://www.bananacifras.com/cifra/d/diante-do-trono/a-ele-a-gloria');
    expect(result.source).toBe('bananacifras');
    expect(result.title).toBe('A Ele a Glória - Diante do Trono');
    expect(result.key).toBe('Em');
    expect(result.stanzas).toEqual([
      {
        type: 'intro',
        lines: ['[Em] [C] [D]'],
      },
      {
        type: 'verse',
        lines: ['[Em]Porque Dele e por E[C]le', '[D]Para Ele são todas [Em]as coisas'],
      },
    ]);
  });

  it('throws CRAWLER_BLOCKED when BananaCifras responds with anti-bot challenge', async (): Promise<void> => {
    const crawler = new BananaCifrasCrawler(async () => ({
      status: 403,
      html: '<html><head><title>Just a moment...</title></head><body></body></html>',
    }));

    await expect(
      crawler.crawl('https://www.bananacifras.com/cifra/a/aline-barros/digno'),
    ).rejects.toMatchObject<Partial<DomainError>>({
      code: 'CRAWLER_BLOCKED',
      httpStatus: 502,
    });
  });
});
