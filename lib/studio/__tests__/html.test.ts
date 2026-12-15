import { describe, expect, it } from 'vitest';
import {
  blockTexts,
  decodeEntities,
  firstParagraphText,
  htmlToText,
  readHeadings,
  readImages,
  readLinks,
} from '@/lib/studio/html';

describe('decodeEntities', () => {
  it('decodes named, decimal and hex references', () => {
    expect(decodeEntities('&lt;b&gt; &amp; &quot;q&quot; &AMP;')).toBe('<b> & "q" &');
    expect(decodeEntities('&#39;&#x27;&#X41;&#128512;')).toBe("''A😀");
  });

  it('leaves unknown and out-of-range references untouched', () => {
    expect(decodeEntities('&bogus; &#0; &#x110000; & alone')).toBe('&bogus; &#0; &#x110000; & alone');
  });

  it('decodes in a single pass', () => {
    expect(decodeEntities('&amp;lt;')).toBe('&lt;');
  });
});

describe('htmlToText', () => {
  it('keeps block boundaries and line breaks as single spaces', () => {
    expect(htmlToText('<h2>Title</h2><p>First\n   line</p><ul><li>a</li><li>b</li></ul><p>x<br>y<br />z</p>')).toBe(
      'Title First line a b x y z',
    );
  });

  it('drops script and style contents', () => {
    expect(htmlToText('<p>Shown</p><script>alert("hidden")</script><style>p { color: red }</style>')).toBe('Shown');
  });

  it('decodes entities after stripping tags, so escaped markup stays as text', () => {
    expect(htmlToText('<p>Use &lt;div&gt; &amp;&nbsp;more</p>')).toBe('Use <div> & more');
  });

  it('joins words that inline formatting splits', () => {
    expect(htmlToText('<p><em>Server</em>-side <a href="/x">render</a>ing with <code>use</code>Effect</p>')).toBe(
      'Server-side rendering with useEffect',
    );
  });
});

describe('readHeadings', () => {
  it('reads each heading level and its visible text in order', () => {
    const html = '<h1>Top</h1><p>x</p><h3 id="a">Deep &amp; <em>nested</em></h3><H2>Upper</H2><header>Not a heading</header>';
    expect(readHeadings(html)).toEqual([
      { level: 1, text: 'Top' },
      { level: 3, text: 'Deep & nested' },
      { level: 2, text: 'Upper' },
    ]);
  });

  it('reports blank headings with empty text', () => {
    expect(readHeadings('<h2></h2><h4> &nbsp; <br></h4>')).toEqual([
      { level: 2, text: '' },
      { level: 4, text: '' },
    ]);
  });
});

describe('readImages', () => {
  it('reads src and the trimmed, decoded alt text of each image', () => {
    const html =
      '<img src="/a.png" alt=" Tom &amp; Jerry "><p>x</p>' +
      "<img alt='Single quoted' src='/b.png' />" +
      '<img data-src="/lazy.png" src="/c.png">';
    expect(readImages(html)).toEqual([
      { src: '/a.png', alt: 'Tom & Jerry' },
      { src: '/b.png', alt: 'Single quoted' },
      { src: '/c.png', alt: '' },
    ]);
  });
});

describe('readLinks', () => {
  it('reads the decoded href and visible text of each link', () => {
    const html =
      '<p><a href="/writing/one?x=1&amp;y=2">One <strong>link</strong></a> ' +
      '<abbr title="HyperText">HTML</abbr> <a>bare</a> ' +
      "<a class=\"x\" href='/two'>Two</a></p>";
    expect(readLinks(html)).toEqual([
      { href: '/writing/one?x=1&y=2', text: 'One link' },
      { href: '', text: 'bare' },
      { href: '/two', text: 'Two' },
    ]);
  });
});

describe('firstParagraphText', () => {
  it('reads the first paragraph, not a preformatted block', () => {
    expect(firstParagraphText('<h2>T</h2><pre>code</pre><p>Opening <em>line</em></p><p>Second</p>')).toBe('Opening line');
    expect(firstParagraphText('<h2>No paragraphs</h2>')).toBe('');
    expect(firstParagraphText('<h2>Context</h2><p></p><p> <br> </p><p>Real opening</p>')).toBe('Real opening');
  });
});

describe('blockTexts', () => {
  it('lists the text of each block in document order, skipping empty ones', () => {
    const html =
      '<h2>Title</h2><p>First <em>para</em></p><p></p>' +
      '<ul><li>one</li><li>two</li></ul>' +
      '<p>line<br>break</p><hr>' +
      '<blockquote><p>Quote</p></blockquote>' +
      '<pre><code>code()</code></pre><script>ignored()</script>';
    expect(blockTexts(html)).toEqual(['Title', 'First para', 'one', 'two', 'line', 'break', 'Quote', 'code()']);
  });

  it('labels images with their alt text where they appear', () => {
    expect(blockTexts('<p>Before</p><img src="/a.png" alt="Diagram"><p>After</p><img src="/b.png">')).toEqual([
      'Before',
      '[Image: Diagram]',
      'After',
      '[Image]',
    ]);
  });
});
