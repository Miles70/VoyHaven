import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n/LanguageContext.jsx';
import InformationPage from '../src/pages/InformationPage.jsx';
import Blog from '../src/pages/Blog.jsx';
import { articlePath, blogPaths, cryptoPath, comparisonPath } from '../shared/blog.js';
export function renderInformation(page, language) {
  return renderToString(<MemoryRouter><LanguageProvider initialLanguage={language}>{blogPaths.includes('/' + page) ? <Blog compare={'/' + page === comparisonPath} cryptoGuide={'/' + page === cryptoPath} article={'/' + page === articlePath} /> : <InformationPage page={page} />}</LanguageProvider></MemoryRouter>);
}
