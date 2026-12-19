// Serve portfolio metadata to link previews that do not execute the React app.
const fs = require('node:fs');
const path = require('node:path');
const out = process.env.BUILD_PATH || 'build';
const url = 'https://www.leximentis.com/portfolio';
const title = 'Portfolio | L.J. Cox · LexiMentis';
const description = 'Explore software by L.J. Cox, from interactive history and legal operations to a driving game set in Olathe, Kansas.';
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
  .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
  .replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + url + '">')
  .replace(/<meta (?:name|property)="(?:og:|twitter:)?(url|title|description|image)"[^>]*>/g,
    (tag, key) => tag.replace(/content="[^"]*"/, 'content="' + ({
      url, title, description, image: 'https://www.leximentis.com/showcase/night.jpg'
    })[key] + '"'));
fs.writeFileSync(path.join(out, 'portfolio.html'), html);
