import { isToken } from '../content/business';

/**
 * Every business fact goes through here. While a value is still a [token] it renders as a
 * dashed cyan placeholder chip, so nobody mistakes it for a real number. Once the value in
 * content/business.ts is real, it renders as plain text.
 * `after` is punctuation that must stay on the same line as the value (". , ) ; :").
 */
export function Ph({ children, after }: { children: string; after?: string }) {
  if (!isToken(children)) return <>{children}{after}</>;
  const chip = (
    <span className="ph" title="Placeholder: the real detail goes here">
      {children}
    </span>
  );
  return after ? <span className="ph-keep">{chip}{after}</span> : chip;
}
