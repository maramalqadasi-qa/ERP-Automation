import { test, expect } from '@playwright/test'

test("API-05 قائمة الأصناف، الحالة وشكل الرد", async ({ request }) => {
  // عيب معروف: products/index يرجع صنفًا واحدًا بدل قائمة (بانتظار إصلاح الفريق)
  test.fail();
  const login = await request.post('/api/v1.0/login', {
    form: {
      company: process.env.ERP_COMPANY!,
      username: process.env.ERP_USER!,
      password: process.env.ERP_PASSWORD!

    }
  })
  const { token } = await login.json();
  const response = await request.post('/api/v1.0/products/index', {
    params: { token, company: process.env.ERP_COMPANY! }
  })
  const body = await response.json()


  // 1. هل نجح الطلب؟
  expect(response.status()).toBe(200);
  expect(body.error).toBe(false);

  // 2. هل الشكل صحيح؟
  expect(Array.isArray(body.data)).toBe(true);
  expect(body.data.length).toBeGreaterThan(0);

  const first = body.data[0];
  expect(first).toHaveProperty('id');
  expect(first).toHaveProperty('name');
  expect(first).toHaveProperty('code');
  expect(first).toHaveProperty('price');

  // 3. هل القيم منطقية؟
  expect(body.data.length).toBeLessThanOrEqual(20);
  expect(Number(body.total)).toBeGreaterThanOrEqual(body.data.length);

})

test("AP-11 إنشاء صنف ", async ({ request }) => {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`
  const productName = `AUTO-API-${stamp}`;
  const productCode = `5${String(stamp).slice(-8)}`;
  const productCost = 100;
  const productPrice = 150;

  const login = await request.post('/api/v1.0/login', {
    form: {
      company: process.env.ERP_COMPANY!,
      username: process.env.ERP_USER!,
      password: process.env.ERP_PASSWORD!
    }
  })
  const { token } = await login.json()

  const addProduct = await request.post('/api/v1.0/products/add', {
    params: { token, company: process.env.ERP_COMPANY! },
    form: { name: productName, code: productCode, cost: productCost, price: productPrice }
  })

  const newProduct = await addProduct.json()
  // 1. الإضافة: الخادم قبل الطلب وأعطى معرّفًا   ← هذا عقد طلب الإضافة نفسه
  expect(addProduct.status()).toBe(200);
  expect(newProduct.error).toBe(false);
  expect(Number(newProduct.item_id)).toBeGreaterThan(0);

  const getProduct = await request.get(`/api/v1.0/products/${newProduct.item_id}`, {
    params: { token, company: process.env.ERP_COMPANY! },
  });

  // 2. حارس: الجلب نجح، فنستطيع المقارنة
  expect(getProduct.status()).toBe(200);
  const product = (await getProduct.json()).data;

  // 3. الجوهر: ما حُفظ يطابق ما أُرسل
  expect(product.name).toBe(productName);
  expect(product.code).toBe(productCode);
  expect(Number(product.price)).toBe(productPrice);
  expect(Number(product.cost)).toBe(productCost);



})
