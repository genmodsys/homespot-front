
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { PlaybackSchedule } from '../../models/playback-schedule';
import { PlaybackScheduleService } from '../../services/playback-schedule.service';
import { AlbumService } from '../../services/album.service';
import { DeviceService, SpotifyDevice } from '../../services/device-service';
import { AuthService } from '../../services/auth.service';
import { SleepSchedule, SleepService } from '../../services/sleep-service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {

  schedules: PlaybackSchedule[] = [];
  loading = false;
  saving = false;
  message = '';
  error = '';

  importing = false;

  devices: SpotifyDevice[] = [];
  selectedDeviceId = '';
  sleepSchedule: SleepSchedule | null = null;
  sleepOptions: { value: string, label: string }[] = [];
  selectedSleepTime = '';

  private readonly sleepDurations = [5, 10, 15, 30, 45, 60];



  private readonly dayOrder = [
    'MONDAY', 'TUESDAY', 'WEDNESDAY',
    'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'
  ];

  readonly dayNames: Record<string, string> = {
    MONDAY: 'Montag',
    TUESDAY: 'Dienstag',
    WEDNESDAY: 'Mittwoch',
    THURSDAY: 'Donnerstag',
    FRIDAY: 'Freitag',
    SATURDAY: 'Samstag',
    SUNDAY: 'Sonntag'
  };

  constructor(
    private http: HttpClient,
    private playbackScheduleService: PlaybackScheduleService,
    private albumService: AlbumService,
    private deviceService: DeviceService,
    private sleepService: SleepService

  ) { }

  ngOnInit(): void {
    this.loading = true;

    this.loadDevices();
    this.createSleepOptions();
    this.loadSleepSchedule();

    this.playbackScheduleService.load().subscribe({
      next: schedules => {
        this.schedules = schedules.map(s => ({
          ...s,
          time: s.time.substring(0, 5)
        }));
        this.loading = false;
      },
      error: () => {
        this.error = 'Error loading settings.';
        this.loading = false;
      }
    });
  }

  private loadSleepSchedule(): void {
    this.sleepService.getSleepSchedule().subscribe(schedule => {
      if (schedule.active && schedule.sleepTime) {
        this.selectedSleepTime = schedule.sleepTime;

        // Vorhandene Endzeit ergänzen, falls sie nicht mehr
        // zu den aktuell berechneten Optionen gehört.
        if (!this.sleepOptions.some(o => o.value === schedule.sleepTime)) {
          const date = new Date(schedule.sleepTime);

          this.sleepOptions.push({
            value: schedule.sleepTime,
            label: this.formatTime(date)
          });
        }
      }
    });
  }

  onSleepTimeChange(value: string): void {
    const schedule: SleepSchedule = {
      id: 1,
      sleepTime: value || null,
      lastRunTime: null,
      active: !!value
    };

    this.sleepService.saveSleepSchedule(schedule).subscribe({
      next: () => console.log('Sleep schedule saved'),
      error: err => console.error('Error saving sleep schedule', err)
    });
  }

  private createSleepOptions(): void {
    const now = new Date();

    this.sleepOptions = this.sleepDurations.map(minutes => {
      const endTime = new Date(now.getTime() + minutes * 60000);

      return {
        value: this.toLocalDateTime(endTime),
        label: `${minutes} min` + ` (${this.formatTime(endTime)})`
      };
    });
  }

  private toLocalDateTime(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
      `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString('de-AT', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }



  loadDevices(): void {
    this.deviceService.getDevices().subscribe(devices => {
      this.devices = devices;

      this.deviceService.getSelectedDevice()
        .subscribe(setting => {
          this.selectedDeviceId = setting.deviceId;
        });
    });
  }

  saveDevice(deviceId: string): void {
    const device = this.devices.find(d => d.id === deviceId);

    if (!device) {
      return;
    }
    this.deviceService.saveDevice(device).subscribe({
      next: () => console.log('Spotify device saved:', device.name),
      error: err => console.error('Could not save device', err)
    });
  }

  save(): void {
    this.saving = true;
    this.message = '';
    this.error = '';

    const payload = this.schedules.map(s => ({
      ...s,
      time: s.time.length === 5 ? s.time + ':00' : s.time
    }));

    this.playbackScheduleService.save(payload).subscribe({
      next: schedules => {
        this.schedules = schedules.map(s => ({
          ...s,
          time: s.time.substring(0, 5)
        }));
        this.message = 'Settings saved.';
        this.saving = false;
      },
      error: () => {
        this.error = 'Failed to save settings.';
        this.saving = false;
      }
    });
  }

  refreshImport() {
    this.importing = true;

    this.http.post(`${AuthService.baseUrl}/sp/import`, {})
      .subscribe({
        next: () => {
          this.importing = false;
          this.albumService.notifyAlbumChanged();
        },
        error: err => {
          console.error('Import failed', err);
          this.importing = false;
        }
      });
  }
}
