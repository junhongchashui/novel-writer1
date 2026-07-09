import dayjs from 'dayjs';
import i18n from '../i18n';

export function formatDate(dateStr: string): string {
  const d = dayjs(dateStr);
  if (!d.isValid()) {
    return dateStr;
  }

  const now = dayjs();
  const diffMinutes = now.diff(d, 'minute');
  const diffHours = now.diff(d, 'hour');
  const diffDays = now.diff(d, 'day');

  if (diffMinutes < 1) {
    return i18n.t('format.justNow');
  }
  if (diffMinutes < 60) {
    return i18n.t('format.minutesAgo', { count: diffMinutes });
  }
  if (diffHours < 24) {
    return i18n.t('format.hoursAgo', { count: diffHours });
  }
  if (diffDays === 1) {
    return i18n.t('format.yesterday', { time: d.format('HH:mm') });
  }
  if (diffDays < 7) {
    return i18n.t('format.daysAgo', { count: diffDays });
  }
  if (d.year() === now.year()) {
    return d.format(i18n.t('format.thisYearDateFormat'));
  }
  return d.format(i18n.t('format.fullDateFormat'));
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatFileSize(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }
  if (bytes < 0) {
    return '0 B';
  }

  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const index = Math.min(i, SIZE_UNITS.length - 1);
  const value = bytes / Math.pow(k, index);

  return `${value.toFixed(index === 0 ? 0 : 1)} ${SIZE_UNITS[index]}`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, Math.max(0, maxLength - 1)) + '…';
}

export function countChineseWords(text: string): number {
  if (!text) {
    return 0;
  }

  let count = 0;

  const chineseChars = text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g);
  if (chineseChars) {
    count += chineseChars.length;
  }

  const englishWordRegex = /[a-zA-Z0-9]+/g;
  const englishWords = text.match(englishWordRegex);
  if (englishWords) {
    count += englishWords.length;
  }

  // CJK 标点不再计入字数，仅统计中文汉字和英文单词/数字
  return count;
}

export function formatWordCount(count: number): string {
  if (count < 0) {
    return i18n.t('format.zeroWords');
  }
  if (count >= 10000) {
    const wan = (count / 10000).toFixed(1).replace(/\.0$/, '');
    return i18n.t('format.tenThousandWords', { count: wan });
  }
  if (count >= 1000) {
    const qian = (count / 1000).toFixed(1).replace(/\.0$/, '');
    return i18n.t('format.thousandWords', { count: qian });
  }
  return i18n.t('format.words', { count });
}

let idCounter = 0;

export function generateId(): string {
  idCounter += 1;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  const counter = idCounter.toString(36);
  return `${timestamp}-${random}-${counter}`;
}
