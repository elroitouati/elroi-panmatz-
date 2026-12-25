// נקודת הכניסה: האפליקציה, והמטפל של הווידג'ט (רץ גם כשהאפליקציה סגורה; פעיל רק באנדרואיד)
import { registerRootComponent } from 'expo';
import App from './App';
import { registerWidget } from './src/widget';

registerRootComponent(App);
registerWidget();
