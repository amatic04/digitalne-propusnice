INSERT INTO passes (id, name, document, status)
VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    'Pero Perić',
    'HR-123456789',
    'ACTIVE'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'Ana Anić',
    'HR-987654321',
    'CANCELLED'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'Iva Ivić',
    'HR-456789123',
    'ACTIVE'
  )
ON CONFLICT (id) DO NOTHING
RETURNING id, name, status;