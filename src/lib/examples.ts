import { StateMachine } from './state-machine';

export interface ExamplePreset {
  id: string;
  name: string;
  description: string;
  category: string;
  machine: StateMachine;
}

const PRESET_TIMESTAMP = 1735689600000;

export const EXAMPLE_PRESETS: ExamplePreset[] = [
  {
    id: 'traffic-light',
    name: 'Traffic Light',
    description: 'Cyclic 3-phase intersection signal with deterministic timer transitions.',
    category: 'Classic',
    machine: {
      id: 'preset-traffic-light',
      name: 'Traffic Light',
      initialStateId: 'red',
      createdAt: PRESET_TIMESTAMP,
      updatedAt: PRESET_TIMESTAMP,
      states: [
        { id: 'red', label: 'Red', x: 60, y: 160, isInitial: true, isFinal: false },
        { id: 'green', label: 'Green', x: 400, y: 160, isInitial: false, isFinal: false },
        { id: 'yellow', label: 'Yellow', x: 740, y: 160, isInitial: false, isFinal: false },
      ],
      transitions: [
        { id: 't-red-green', sourceId: 'red', targetId: 'green', label: 'TIMER_EXPIRED' },
        { id: 't-green-yellow', sourceId: 'green', targetId: 'yellow', label: 'TIMER_EXPIRED' },
        { id: 't-yellow-red', sourceId: 'yellow', targetId: 'red', label: 'CAUTION_COMPLETE' },
      ],
    },
  },
  {
    id: 'auth-flow',
    name: 'Auth & MFA Flow',
    description: 'Credential verification with multi-factor challenge, retry recovery, and sign-out.',
    category: 'Security',
    machine: {
      id: 'preset-auth-flow',
      name: 'Auth & MFA Flow',
      initialStateId: 'logged_out',
      createdAt: PRESET_TIMESTAMP,
      updatedAt: PRESET_TIMESTAMP,
      states: [
        { id: 'logged_out', label: 'Logged Out', x: 60, y: 190, isInitial: true, isFinal: false },
        { id: 'authenticating', label: 'Authenticating', x: 460, y: 190, isInitial: false, isFinal: false },
        { id: 'mfa_required', label: 'MFA Required', x: 860, y: 50, isInitial: false, isFinal: false },
        { id: 'auth_failed', label: 'Auth Failed', x: 860, y: 350, isInitial: false, isFinal: false },
        { id: 'authenticated', label: 'Authenticated', x: 1260, y: 190, isInitial: false, isFinal: true },
      ],
      transitions: [
        { id: 't-login', sourceId: 'logged_out', targetId: 'authenticating', label: 'SUBMIT' },
        { id: 't-challenge', sourceId: 'authenticating', targetId: 'mfa_required', label: 'MFA_CHECK' },
        { id: 't-direct-ok', sourceId: 'authenticating', targetId: 'authenticated', label: 'PASS' },
        { id: 't-invalid', sourceId: 'authenticating', targetId: 'auth_failed', label: 'FAIL' },
        { id: 't-mfa-ok', sourceId: 'mfa_required', targetId: 'authenticated', label: 'VERIFY_OTP' },
        { id: 't-mfa-fail', sourceId: 'mfa_required', targetId: 'auth_failed', label: 'OTP_EXPIRED' },
        { id: 't-retry', sourceId: 'auth_failed', targetId: 'authenticating', label: 'RETRY' },
        { id: 't-signout', sourceId: 'authenticated', targetId: 'logged_out', label: 'SIGN_OUT' },
      ],
    },
  },
  {
    id: 'order-checkout',
    name: 'Order Checkout',
    description: 'E-commerce cart, shipping, payment retry loop, and terminal confirmation or cancellation.',
    category: 'E-Commerce',
    machine: {
      id: 'preset-order-checkout',
      name: 'Order Checkout',
      initialStateId: 'cart',
      createdAt: PRESET_TIMESTAMP,
      updatedAt: PRESET_TIMESTAMP,
      states: [
        { id: 'cart', label: 'Shopping Cart', x: 60, y: 180, isInitial: true, isFinal: false },
        { id: 'shipping', label: 'Shipping Details', x: 400, y: 180, isInitial: false, isFinal: false },
        { id: 'payment', label: 'Payment Processing', x: 740, y: 180, isInitial: false, isFinal: false },
        { id: 'payment_failed', label: 'Payment Failed', x: 740, y: 340, isInitial: false, isFinal: false },
        { id: 'confirmed', label: 'Order Confirmed', x: 1080, y: 90, isInitial: false, isFinal: true },
        { id: 'cancelled', label: 'Cancelled', x: 1080, y: 270, isInitial: false, isFinal: true },
      ],
      transitions: [
        { id: 't-checkout', sourceId: 'cart', targetId: 'shipping', label: 'PROCEED_TO_CHECKOUT' },
        { id: 't-abandon', sourceId: 'cart', targetId: 'cancelled', label: 'ABANDON_CART' },
        { id: 't-confirm-addr', sourceId: 'shipping', targetId: 'payment', label: 'CONFIRM_ADDRESS' },
        { id: 't-edit-cart', sourceId: 'shipping', targetId: 'cart', label: 'EDIT_CART' },
        { id: 't-paid', sourceId: 'payment', targetId: 'confirmed', label: 'PAYMENT_SUCCEEDED' },
        { id: 't-declined', sourceId: 'payment', targetId: 'payment_failed', label: 'PAYMENT_DECLINED' },
        { id: 't-retry-pay', sourceId: 'payment_failed', targetId: 'payment', label: 'RETRY_PAYMENT' },
        { id: 't-cancel-order', sourceId: 'payment_failed', targetId: 'cancelled', label: 'CANCEL_ORDER' },
      ],
    },
  },
  {
    id: 'async-request',
    name: 'Async Request',
    description: 'Data-fetching workflow with automatic backoff retries, error recovery, and cache invalidation.',
    category: 'Frontend',
    machine: {
      id: 'preset-async-request',
      name: 'Async Request',
      initialStateId: 'idle',
      createdAt: PRESET_TIMESTAMP,
      updatedAt: PRESET_TIMESTAMP,
      states: [
        { id: 'idle', label: 'Idle', x: 60, y: 180, isInitial: true, isFinal: false },
        { id: 'loading', label: 'Loading', x: 400, y: 180, isInitial: false, isFinal: false },
        { id: 'retrying', label: 'Retrying', x: 400, y: 340, isInitial: false, isFinal: false },
        { id: 'success', label: 'Success', x: 740, y: 90, isInitial: false, isFinal: true },
        { id: 'error', label: 'Error', x: 740, y: 270, isInitial: false, isFinal: false },
      ],
      transitions: [
        { id: 't-fetch', sourceId: 'idle', targetId: 'loading', label: 'FETCH' },
        { id: 't-resolve', sourceId: 'loading', targetId: 'success', label: 'RESOLVE' },
        { id: 't-transient', sourceId: 'loading', targetId: 'retrying', label: 'TRANSIENT_FAILURE' },
        { id: 't-fatal', sourceId: 'loading', targetId: 'error', label: 'FATAL_ERROR' },
        { id: 't-backoff', sourceId: 'retrying', targetId: 'loading', label: 'RETRY_BACKOFF' },
        { id: 't-max-retry', sourceId: 'retrying', targetId: 'error', label: 'MAX_RETRIES_EXCEEDED' },
        { id: 't-refetch', sourceId: 'error', targetId: 'loading', label: 'REFETCH' },
        { id: 't-reset', sourceId: 'error', targetId: 'idle', label: 'RESET' },
        { id: 't-invalidate', sourceId: 'success', targetId: 'idle', label: 'INVALIDATE' },
      ],
    },
  },
];

/** Clones an example preset with a fresh machine ID and current timestamps. */
export function instantiateExample(presetId: string): StateMachine | null {
  const preset = EXAMPLE_PRESETS.find((item) => item.id === presetId);
  if (!preset) return null;

  const now = Date.now();
  return {
    ...preset.machine,
    id: `machine-${now}`,
    states: preset.machine.states.map((state) => ({ ...state })),
    transitions: preset.machine.transitions.map((transition) => ({ ...transition })),
    createdAt: now,
    updatedAt: now,
  };
}
