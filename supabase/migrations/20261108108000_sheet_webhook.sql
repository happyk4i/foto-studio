-- URL Web App Google Apps Script untuk rekap pendapatan ke Google Spreadsheet.
alter table public.settings add column if not exists sheet_webhook text;
