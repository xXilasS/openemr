import '../styles/main.css';
import { mountIsland } from '../lib/mount-island';
import { WolfAppBrandCard } from '../components/WolfAppBrandCard';

// Mount the branding card to the specified anchor
mountIsland(WolfAppBrandCard, 'wolfapp-login-branding');
