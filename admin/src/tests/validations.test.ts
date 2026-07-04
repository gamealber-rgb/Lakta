import { describe, it, expect } from 'vitest';
import { changePasswordSchema } from '@/utils/validations';

describe('changePasswordSchema', () => {
  it('accepts valid passwords', () => {
    const result = changePasswordSchema.safeParse({
      current_password: 'OldPass123!',
      new_password: 'NewPass456!',
      confirm_password: 'NewPass456!',
    });
    expect(result.success).toBe(true);
  });

  it('rejects mismatched confirmation', () => {
    const result = changePasswordSchema.safeParse({
      current_password: 'OldPass123!',
      new_password: 'NewPass456!',
      confirm_password: 'Different!',
    });
    expect(result.success).toBe(false);
  });
});
