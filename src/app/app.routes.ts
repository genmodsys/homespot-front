import { Routes } from '@angular/router';
import { AlbumListComponent } from './components/album-list/album-list.component';
import { SettingsComponent } from './components/settings/settings.component';


export const routes: Routes = [
      { path: '', component: AlbumListComponent },
      { path: 'settings', component: SettingsComponent }
];
