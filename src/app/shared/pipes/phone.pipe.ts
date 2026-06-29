import { Pipe, PipeTransform } from '@angular/core';

/** 770000001 -> +221 77 000 00 01 */
@Pipe({ name: 'phone', standalone: true })
export class PhonePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) { return ''; }
    const digits = value.replace(/\D/g, '').replace(/^221/, '');
    if (digits.length !== 9) { return value; }
    const p = digits;
    return `+221 ${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5, 7)} ${p.slice(7, 9)}`;
  }
}
