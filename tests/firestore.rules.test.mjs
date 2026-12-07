import { readFileSync } from 'node:fs';
import { test, beforeAll, afterAll, beforeEach } from 'node:test';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { serverTimestamp, Timestamp } from 'firebase/firestore';

const PROJECT_ID = 'demo-zadrzanyvodicak';
const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

const ADMIN_EMAIL = 'erikbabcan@gmail.com';

const ctxUnauth = { firestore: {} };
const ctxUnverified = {
  auth: { uid: 'u1', token: { email_verified: false, email: 'u1@example.com' } },
};
const ctxU1 = {
  auth: { uid: 'u1', token: { email_verified: true, email: 'u1@example.com' } },
};
const ctxU2 = {
  auth: { uid: 'u2', token: { email_verified: true, email: 'u2@example.com' } },
};
const ctxAdmin = {
  auth: { uid: 'admin1', token: { email_verified: true, email: ADMIN_EMAIL } },
};
const ctxAdminUnverified = {
  auth: { uid: 'admin1', token: { email_verified: false, email: ADMIN_EMAIL } },
};

function userPayload(uid, overrides = {}) {
  return {
    uid,
    email: 'u1@example.com',
    displayName: 'User One',
    role: 'driver',
    activeInput: {},
    lastResult: {},
    timeline: [],
    reminders: [],
    secondStartChecklistDoneIds: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

function inquiryPayload(uid, id, overrides = {}) {
  return {
    id,
    uid,
    specialistId: 'spec-1',
    specialistName: 'JUDr. Test',
    category: 'advokat',
    region: 'Bratislava',
    caseClassification: 'Pokuta 71',
    urgency: 'standard',
    clientName: 'User One',
    clientPhone: '+421900000000',
    clientEmail: 'u1@example.com',
    message: 'Popis pripadu',
    status: 'Odoslaný kvalifikovaný dopyt',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

function orderPayload(uid, id, overrides = {}) {
  return {
    id,
    uid,
    packageId: 'basic_49',
    packageName: 'Základný servis',
    basePriceEur: 49,
    addLawyerAppealReview: false,
    totalPriceEur: 49,
    clientName: 'User One',
    clientPhone: '+421900000000',
    clientEmail: 'u1@example.com',
    region: 'Bratislava',
    caseSummary: 'Strucny popis',
    status: 'Evidovaná objednávka',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

function documentPayload(uid, id, overrides = {}) {
  return {
    id,
    uid,
    templateId: 'return_unpaid_fine_71',
    title: 'Vratenie pokuty',
    priceEur: 49,
    requiresLawyerReview: false,
    lawyerReviewRequested: false,
    formValues: {},
    renderedText: 'Text dokumentu',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

let testEnv;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

async function seed(path, data) {
  const db = testEnv.withSecurityRulesDisabled().firestore;
  const { doc, setDoc } = await import('firebase/firestore');
  await setDoc(doc(db, path), data);
}

// ---------------------------------------------------------------------------
// Dirty Dozen — vsech 12 payloadu MUSI byt PERMISSION_DENIED
// ---------------------------------------------------------------------------

test('1. unauthenticated write to /inquiries is denied', async () => {
  const db = testEnv.unauthenticated().firestore();
  await assertFails(
    db.collection('inquiries').doc('inq-1').set(inquiryPayload('u1', 'inq-1'))
  );
});

test('2. unverified email cannot create /users/u1', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: false, email: 'u1@example.com' }).firestore();
  await assertFails(db.doc('users/u1').set(userPayload('u1')));
});

test('3. self-assigned role admin on create is denied', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(db.doc('users/u1').set(userPayload('u1', { role: 'admin' })));
});

test('4. cross-user PII read is denied (users + documents)', async () => {
  await seed('users/u1', userPayload('u1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  await seed('users/u1/documents/doc-1', documentPayload('u1', 'doc-1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  const db = testEnv.authenticatedContext('u2', { email_verified: true, email: 'u2@example.com' }).firestore();
  await assertFails(db.doc('users/u1').get());
  await assertFails(db.doc('users/u1/documents/doc-1').get());
});

test('5. uid spoofing on inquiry create is denied', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(db.collection('inquiries').doc('inq-2').set(inquiryPayload('u2', 'inq-2')));
});

test('6. ghost field injection on /users update is denied', async () => {
  await seed('users/u1', userPayload('u1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(
    db.doc('users/u1').update({ displayName: 'New', isPremium: true, updatedAt: serverTimestamp() })
  );
});

test('7. ID poisoning is denied', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(db.collection('inquiries').doc('bad$id').set(inquiryPayload('u1', 'bad$id')));
  await assertFails(
    db.collection('inquiries').doc('x'.repeat(129)).set(inquiryPayload('u1', 'x'.repeat(129)))
  );
});

test('8. backdated createdAt on serviceOrder create is denied', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  const past = Timestamp.fromDate(new Date(Date.now() - 86400000));
  await assertFails(
    db.collection('serviceOrders').doc('ord-1').set(orderPayload('u1', 'ord-1', { createdAt: past }))
  );
});

test('9. immutable field mutation on documents update is denied', async () => {
  await seed('users/u1', userPayload('u1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  await seed('users/u1/documents/doc-1', documentPayload('u1', 'doc-1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(
    db.doc('users/u1/documents/doc-1').update({ uid: 'u2', updatedAt: serverTimestamp() })
  );
  await assertFails(
    db.doc('users/u1/documents/doc-1').update({ createdAt: Timestamp.now(), updatedAt: serverTimestamp() })
  );
});

test('10. non-admin status transition on serviceOrder is denied', async () => {
  await seed('serviceOrders/ord-1', orderPayload('u1', 'ord-1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(
    db.doc('serviceOrders/ord-1').update({ status: 'Dokončená', updatedAt: serverTimestamp() })
  );
});

test('11. admin email spoof with unverified token cannot list /inquiries', async () => {
  const db = testEnv.authenticatedContext('admin1', { email_verified: false, email: ADMIN_EMAIL }).firestore();
  await assertFails(db.collection('inquiries').get());
});

test('12. payload exhaustion (reminders > 50, renderedText > 15000) is denied', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertFails(
    db.doc('users/u1').set(userPayload('u1', { reminders: Array.from({ length: 51 }, () => ({})) }))
  );
  await seed('users/u1', userPayload('u1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  await assertFails(
    db.doc('users/u1/documents/doc-1').set(documentPayload('u1', 'doc-1', { renderedText: 'x'.repeat(15001) }))
  );
});

// ---------------------------------------------------------------------------
// Legitimni operace — MUSI projit
// ---------------------------------------------------------------------------

test('L1. verified user can create and update own /users/u1', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertSucceeds(db.doc('users/u1').set(userPayload('u1')));
  await assertSucceeds(db.doc('users/u1').update({ displayName: 'Nove meno', updatedAt: serverTimestamp() }));
});

test('L2. verified user can create inquiry', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertSucceeds(db.collection('inquiries').doc('inq-1').set(inquiryPayload('u1', 'inq-1')));
});

test('L3. verified user can create service order', async () => {
  const db = testEnv.authenticatedContext('u1', { email_verified: true, email: 'u1@example.com' }).firestore();
  await assertSucceeds(db.collection('serviceOrders').doc('ord-1').set(orderPayload('u1', 'ord-1')));
});

test('L4. admin can transition inquiry status', async () => {
  await seed('inquiries/inq-1', inquiryPayload('u1', 'inq-1', { createdAt: Timestamp.now(), updatedAt: Timestamp.now() }));
  const db = testEnv.authenticatedContext('admin1', { email_verified: true, email: ADMIN_EMAIL }).firestore();
  await assertSucceeds(
    db.doc('inquiries/inq-1').update({ status: 'V riešení', updatedAt: serverTimestamp() })
  );
});

test('L5. public can read published article but not draft', async () => {
  await seed('blog_articles/pub-1', { status: 'published', slug: 'clanok-1' });
  await seed('blog_articles/draft-1', { status: 'draft', slug: 'koncept-1' });
  const db = testEnv.unauthenticated().firestore();
  await assertSucceeds(db.doc('blog_articles/pub-1').get());
  await assertFails(db.doc('blog_articles/draft-1').get());
});
