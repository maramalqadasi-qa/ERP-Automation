import { test, expect } from '@playwright/test'
import { newCustomer } from '../../models/customer';
import { existing } from '../../data/testData';
import { apiAuth } from '../../clients/apiAuth';
import { CustomersClient } from '../../clients/customersClient'

test("API-06 البحث في العملاء يرجع المطابق فقط'", async ({ request }) => {
    // عيب معروف: فلترا name وq في customers/index لا يعملان، ويرجع كل العملاء (بانتظار إصلاح الفريق)
    test.fail();
    //أولا إرسال الطلب ببيانات مسموحة
    const login = await request.post('/api/v1.0/login', {
        form: {
            company: process.env.ERP_COMPANY!,
            username: process.env.ERP_USER!,
            password: process.env.ERP_PASSWORD!
        }
    })
    // استخدام التوكن للوصول للعملاء والبحث عن اسم عميل 
    const { token } = await login.json()

    const response = await request.post('/api/v1.0/customers/index', {
        params: { token, company: process.env.ERP_COMPANY!, name: existing.customerSearchWord }
    })
    const body = await response.json()  // 1. هل نجح الطلب؟
    expect(response.status()).toBe(200);
    expect(body.error).toBe(false);

    // 2. هل الشكل صحيح؟
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    // 3. هل كل النتائج تطابق البحث؟
    for (const customer of body.data) {
        expect(customer.name).toContain(existing.customerSearchWord);
    }

})

test('API-07 إنشاء عميل يرجع معرّفه', async ({ request }) => {
    const customers = new CustomersClient(request, apiAuth());
    const customer = newCustomer('AUTO-API');

    const response = await customers.create(customer);
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.error).toBe(false);
    expect(Number(body.item_id)).toBeGreaterThan(0);
    expect(Number(body.item_id)).toBe(body.id);
});
test('API-08 رفض عميل دون اسم', async ({ request }) => {
    // عيب معروف: customers/add يُنشئ عميلًا دون الحقل الإلزامي name (بانتظار إصلاح الفريق)
    test.fail();
    const customers = new CustomersClient(request, apiAuth());
    const customerPhone = newCustomer('AUTO-API').phone;

    const response = await customers.create({ phone: customerPhone })
    const body = await response.json()

    expect(body.error).toBe(true);
    expect(body.msg).toBeTruthy();
    expect(body.item_id).toBeUndefined();
})

test('API-09 جلب العميل ومطابقة بياناته', async ({ request }) => {
    const customers = new CustomersClient(request, apiAuth());
    // بيانات فريدة لهذا التشغيل
    const customer = newCustomer('AUTO-API');

    // إنشاء العميل
    const response = await customers.create(customer)
    const body = await response.json()
    //التحقق من نجاح الإضافة
    expect(body.error).toBe(false)

    const customerID = body.item_id;
    const getCustomerDetails = await customers.get(customerID);
    expect(getCustomerDetails.status()).toBe(200);              // 1. الحارس أولًا
    const customerDetails = await getCustomerDetails.json();   // 2. ثم قراءة الرد

    //التحقق من بيانات العميل
    expect(customerDetails.error).toBe(false);
    expect(customerDetails.data.id).toBe(customerID);
    expect(customerDetails.data.name).toBe(customer.name);
    expect(customerDetails.data.phone).toBe(customer.phone);
})

test("API-10 تعديل عميل ومطابقة بياناته", async ({ request }) => {
    const customers = new CustomersClient(request, apiAuth());
    // بيانات فريدة لهذا التشغيل 
    const customer = newCustomer('AUTO-API');


    const createNewCustomer = await customers.create(customer)
    const body = await createNewCustomer.json()
    //التحقق من نجاح الإضافة
    expect(body.error).toBe(false)
    // اخذ الرقم الخاص بالعميل لاستخدامة في طلب التعديل
    const customerID = body.item_id;

    const updatedPhone = newCustomer('AUTO-API').phone
    expect(updatedPhone).not.toBe(customer.phone);   // نتأكد أن الهاتف الجديد مختلف فعلًا
    // تعديل العميل
    const editResponse = await customers.update(customerID, { phone: updatedPhone });
    expect(editResponse.status()).toBe(200);
    const editBody = await editResponse.json();
    expect(editBody.error).toBe(false);

    // جلب العميل بعد التعديل
    const getResponse = await customers.get(customerID);
    expect(getResponse.status()).toBe(200);
    const customerAfterEdit = await getResponse.json();

    expect(customerAfterEdit.data.phone).toBe(updatedPhone);   // التعديل طُبق
    expect(customerAfterEdit.data.name).toBe(customer.name);    // الاسم لم يُمس
})