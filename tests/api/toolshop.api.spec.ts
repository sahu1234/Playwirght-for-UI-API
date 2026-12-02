import { test, expect } from '@playwright/test';
import { ApiClient } from '@api/api.client';
import { type Product } from '@schemas/product.schema';
import { type RegisterUserRequest } from '@schemas/user.schema';

function buildUniqueUser(): RegisterUserRequest {
  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
  return {
    first_name: 'QA',
    last_name: 'Architect',
    dob: '1995-06-15',
    phone: '5551234567',
    email: `qa.${uniqueSuffix}@example.com`,
    password: 'StrongPassword!123',
    address: {
      street: '101 Testing Way',
      city: 'Austin',
      state: 'TX',
      country: 'US',
      postal_code: '73301',
    },
  };
}

test.describe('Toolshop API — Users, Products & Carts', () => {
  test('1. Register, login, and fetch authenticated profile (/users/*)', async ({ request }) => {
    const api = new ApiClient(request);
    const userPayload = buildUniqueUser();

    const registerRes = await api.users.register(userPayload);
    expect(registerRes.status).toBe(201);
    expect(registerRes.data.email).toBe(userPayload.email);

    const loginRes = await api.users.login({
      email: userPayload.email,
      password: userPayload.password,
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.data.token_type.toLowerCase()).toBe('bearer');

    const profileRes = await api.users.getMe(loginRes.data.access_token);
    expect(profileRes.status).toBe(200);
    expect(profileRes.data.email).toBe(userPayload.email);
  });

  test('2. Product catalog and detail responses satisfy Zod contracts (/products)', async ({
    request,
  }) => {
    const api = new ApiClient(request);

    const listRes = await api.products.list({ page: 1 });
    expect(listRes.status).toBe(200);
    expect(listRes.headers['content-type']).toContain('application/json');
    expect(listRes.data.data.length).toBeGreaterThan(0);

    const firstProduct = listRes.data.data[0];
    expect(firstProduct).toBeDefined();

    const detailRes = await api.products.getById(firstProduct!.id);
    expect(detailRes.status).toBe(200);
    expect(detailRes.data.id).toBe(firstProduct!.id);
    expect(detailRes.data.name).toBe(firstProduct!.name);
  });

  test('3. Full cart CRUD lifecycle (create, add, read, update quantity, remove, delete)', async ({
    request,
  }) => {
    const api = new ApiClient(request);

    // Find an in-stock product to avoid out-of-stock rejections
    const productsRes = await api.products.list({ page: 1 });
    const inStockProduct = productsRes.data.data.find((p: Product) => p.in_stock);
    expect(inStockProduct, 'Expected at least one in-stock product').toBeDefined();
    const productId = inStockProduct!.id;

    // Create cart
    const createRes = await api.carts.create();
    expect(createRes.status).toBe(201);
    const cartId = createRes.data.id;

    // Add item
    const addRes = await api.carts.addItem(cartId, { product_id: productId, quantity: 1 });
    expect(addRes.status).toBe(200);

    // Update item quantity
    const updateRes = await api.carts.updateItemQuantity(cartId, {
      product_id: productId,
      quantity: 3,
    });
    expect(updateRes.status).toBe(200);

    // Verify updated cart state
    const getRes = await api.carts.getById(cartId);
    expect(getRes.status).toBe(200);
    expect(getRes.data.cart_items).toEqual(
      expect.arrayContaining([expect.objectContaining({ product_id: productId, quantity: 3 })]),
    );

    // Remove item & delete cart
    const removeItemRes = await api.carts.removeItem(cartId, productId);
    expect(removeItemRes.status()).toBe(204);

    const deleteCartRes = await api.carts.removeCart(cartId);
    expect(deleteCartRes.status()).toBe(204);
  });

  test('4. Negative 401 — rejects invalid login credentials and unauthenticated /users/me', async ({
    request,
  }) => {
    const api = new ApiClient(request);

    const badLoginRes = await api.users.login(
      { email: 'nonexistent.user@example.com', password: 'WrongPassword!123' },
      false, // skip success schema validation for error response
    );
    expect(badLoginRes.status).toBe(401);

    const unauthProfileRes = await api.users.getMe(undefined, false);
    expect(unauthProfileRes.status).toBe(401);
  });

  test('5. Negative 422 — rejects malformed registration payload with validation errors', async ({
    request,
  }) => {
    const api = new ApiClient(request);

    const invalidRegisterRes = await api.users.register(
      {
        first_name: '',
        email: 'not-an-email',
        password: '123',
      },
      false,
    );
    expect(invalidRegisterRes.status).toBe(422);
    expect(invalidRegisterRes.data).toBeTruthy();
  });
});
