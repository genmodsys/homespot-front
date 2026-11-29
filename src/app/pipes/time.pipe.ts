import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: "time"
})
export class TimePipe implements PipeTransform {
  transform(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }


}
