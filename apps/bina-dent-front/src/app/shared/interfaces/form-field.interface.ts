export interface FormField {
  type: string;
  id: string;
  name: string;
  placeholder: string;
  options?: { value: string; label: string; englishLabel: string }[];
  englishName: string;
}
