import { createRoot } from 'react-dom/client';
import ErrorBoundary from './components/ErrorBoundary';
import PrintEditor from './components/PrintEditor';

createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
        <PrintEditor />
    </ErrorBoundary>,
);
