import './styles.css';
import { mountGameShell } from './ui/shell';

const app = document.getElementById('app');
if (app) {
  mountGameShell(app);
}
