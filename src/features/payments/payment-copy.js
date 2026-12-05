export const auditNextStep = 'We’ll request a complete video walkthrough of your process, preferably Loom, along with supporting information and any limited access needed for assessment. The delivery timeline begins after we confirm we have everything required. Implementation requires a separate quotation and approval.';

export const paymentOutcomes = {
  pending: ['Payment not confirmed', 'Check the payment status before trying again. We’ve saved your answers.'],
  processing: ['Payment processing', 'Stripe is still processing your payment. Check again in a moment.'],
  paid: ['Payment received', 'Thanks for your payment. ' + auditNextStep],
  failed: ['Payment failed', 'Stripe couldn’t complete the payment. Your answers are saved, so you can try again.'],
  incomplete: ['Checkout not completed', 'We’ve saved your answers. You can pick up where you left off when you’re ready to pay.'],
};

export const sandboxNotice = 'Stripe test mode. No real charge or paid-service booking.';
