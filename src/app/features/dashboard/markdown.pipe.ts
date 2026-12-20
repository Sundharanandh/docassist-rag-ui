import { Pipe, PipeTransform } from '@angular/core';

import MarkdownIt from 'markdown-it';

import hljs from 'highlight.js/lib/core';

import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import xml from 'highlight.js/lib/languages/xml';
import bash from 'highlight.js/lib/languages/bash';

// Register programming languages

hljs.registerLanguage('java', java);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('json', json);
hljs.registerLanguage('python', python);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('bash', bash);

@Pipe({
  name: 'markdown',
  standalone: true,
  pure: true
})
export class MarkdownPipe implements PipeTransform {

  private readonly md = new MarkdownIt({

    html: false,

    linkify: true,

    breaks: true,

    highlight: (code: string, language: string) => {

      const lang = language.toLowerCase();

      if (lang && hljs.getLanguage(lang)) {

        try {

          return hljs.highlight(code, {
            language: lang,
            ignoreIllegals: true
          }).value;

        } catch {

          return '';
        }
      }

      return '';
    }

  }).disable('image');

  transform(value: string | null | undefined): string {

    if (!value) {
      return '';
    }

    return this.md.render(value);
  }
}