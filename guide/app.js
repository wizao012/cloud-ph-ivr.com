(() => {
  'use strict';

  const FORM_TYPE = 'guide_download';
  const FORM_ID = 'phone-guide-download';
  const POLICY_URL = 'https://012grp.co.jp/policy';
  const DOWNLOAD_URL = 'https://cloud-ph-ivr.com/guide/downloads/phone-workplace-guide.pdf';
  const REQUEST_TIMEOUT_MS = 20000;
  const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const META_SOURCES = ['meta', 'facebook', 'fb', 'instagram', 'ig', 'messenger', 'threads', 'an'];
  const FIELD_RULES = [
    ['company', '会社名をご入力ください。'],
    ['family-name', '姓をご入力ください。'],
    ['given-name', '名をご入力ください。'],
    ['email', 'メールアドレスをご入力ください。'],
    ['phone', '電話番号をご入力ください。'],
    ['consent', 'プライバシーポリシーへの同意が必要です。']
  ];

  function getAttribution() {
    const query = new URLSearchParams(window.location.search);
    const utm = {};
    for (const field of UTM_FIELDS) {
      utm[field] = (query.get(field) || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 300);
    }

    const source = utm.utm_source.toLowerCase();
    if (source) return { ...utm, lead_source: META_SOURCES.includes(source) ? 'meta' : 'other' };

    // Meta sometimes appends a click ID even if campaign UTMs are absent.
    if (query.get('fbclid')) return { ...utm, lead_source: 'meta' };
    if (document.referrer) {
      const referrer = new URL(document.referrer);
      const isMeta = ['facebook.com', 'instagram.com', 'messenger.com', 'threads.net', 'threads.com', 'fb.com']
        .some(domain => referrer.hostname === domain || referrer.hostname.endsWith('.' + domain));
      if (isMeta) return { ...utm, lead_source: 'meta' };
      if (referrer.origin !== window.location.origin) return { ...utm, lead_source: 'other' };
    }
    return { ...utm, lead_source: 'direct' };
  }

  function createSubmissionId() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  const form = document.getElementById('download-form');
  if (!form) return;
  const endpoint = new URL(form.action);
  if (endpoint.origin !== 'https://hooks.zapier.com' || !endpoint.pathname.startsWith('/hooks/catch/')) return;

  const button = document.getElementById('download-submit');
  const status = document.getElementById('form-status');
  const initialLabel = button.textContent;
  const inputs = Array.from(form.querySelectorAll('input'));
  const attribution = getAttribution();
  let submitting = false;
  let submission = null;

  function setError(id, text) {
    const field = document.getElementById(id);
    const message = document.getElementById(id + '-error');
    const descriptions = (field.getAttribute('aria-describedby') || '').split(/\s+/)
      .filter(description => description && description !== message.id);
    message.textContent = text;
    if (text) {
      field.setAttribute('aria-invalid', 'true');
      descriptions.push(message.id);
    } else {
      field.removeAttribute('aria-invalid');
    }
    if (descriptions.length) {
      field.setAttribute('aria-describedby', descriptions.join(' '));
    } else {
      field.removeAttribute('aria-describedby');
    }
  }

  function validatePhone(input) {
    const value = input.value.normalize('NFKC').replace(/[‐‑‒–—―−]/g, '-');
    input.value = value;
    const digits = value.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]+$/.test(value) || digits.length < 8 || digits.length > 15) {
      return '電話番号を数字とハイフンなどで入力してください。';
    }

    const international = value.startsWith('+');
    const japanese = !international || digits.startsWith('81');
    const number = international && japanese ? digits.replace(/^810?/, '0') : digits;
    const consecutive = '0123456789'.repeat(3).includes(number) || '9876543210'.repeat(3).includes(number);
    if (consecutive || /^(\d)\1+$/.test(number) || /^0(?:50|60|70|80|90)0{8}$/.test(number)
        || /^0[36](?:0{8}|12345678)$/.test(number)) {
      return '現在ご利用中の電話番号をご入力ください。';
    }

    if (japanese) {
      const usesElevenDigits = /^0(?:50|60|70|80|90)/.test(number);
      if (!/^0[1-9]\d+$/.test(number) || number.length !== (usesElevenDigits ? 11 : 10)) {
        return '電話番号を市外局番など、先頭からご入力ください。';
      }
      // The local exchange must start at 2 for the verified 045 and 0721 areas.
      if (/^(?:045|0721)[01]/.test(number)) {
        return '市外局番と市内局番をご確認ください。';
      }
    } else if (number.startsWith('0')) {
      return '海外の電話番号は「+」に続けて国番号からご入力ください。';
    } else if (number.startsWith('1') && number.length < 11) {
      // Country code +1 requires ten digits after the country code.
      return '電話番号は国番号・市外局番を含めて最後までご入力ください。';
    }
    return '';
  }

  function validate() {
    let firstInvalid = null;
    for (const [id, missingMessage] of FIELD_RULES) {
      const input = document.getElementById(id);
      let error = '';
      if (input.type === 'checkbox') {
        if (!input.checked) error = missingMessage;
      } else {
        input.value = input.value.trim();
        if (!input.value) error = missingMessage;
        else if (input.value.length > input.maxLength) error = '入力内容が長すぎます。';
        else if ((id === 'family-name' || id === 'given-name') && input.value.normalize('NFKC').toLowerCase().includes('richard')) {
          error = 'ご担当者名をご確認ください。';
        }
        else if (input.type === 'email' && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))) {
          error = 'メールアドレスの形式をご確認ください。';
        } else if (input.type === 'tel') {
          error = validatePhone(input);
        }
      }
      setError(id, error);
      if (error && !firstInvalid) firstInvalid = input;
    }
    return firstInvalid;
  }

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  function setSubmitting(value) {
    submitting = value;
    button.disabled = value;
    for (const input of inputs) input.disabled = value;
    form.setAttribute('aria-busy', String(value));
    button.textContent = value ? '送信しています…' : initialLabel;
  }

  function makePayload() {
    const fields = new FormData(form);
    const sourceLabel = { meta: 'Meta', other: 'その他', direct: '直接・流入元不明' }[attribution.lead_source];
    return {
      company: fields.get('company'),
      name: fields.get('name'),
      name02: fields.get('name02'),
      email: fields.get('email'),
      tel: fields.get('tel'),
      inquiry: '',
      inquiry_type: '',
      form_type: FORM_TYPE,
      form_type_label: '資料DLフォーム',
      form_id: FORM_ID,
      lead_source_label: sourceLabel,
      admin_guide_note: 'フォーム種別：資料DLフォーム\n流入元：' + sourceLabel,
      guide_email_note: 'お申し込みいただいた電話受付6サービス比較ガイドは、以下のリンクからダウンロードできます。\n' + DOWNLOAD_URL,
      page_url: window.location.origin + window.location.pathname,
      download_url: DOWNLOAD_URL,
      privacy_consent: String(fields.has('consent')),
      marketing_opt_in: String(fields.has('marketing_opt_in')),
      consent_policy_url: POLICY_URL,
      ...attribution
    };
  }

  function clearFieldError(event) {
    const id = event.target.id;
    if (FIELD_RULES.some(([fieldId]) => fieldId === id)) setError(id, '');
  }
  form.addEventListener('input', clearFieldError);
  form.addEventListener('change', clearFieldError);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    setStatus('');

    const invalid = validate();
    if (invalid) {
      setStatus('入力内容をご確認ください。', true);
      invalid.focus();
      return;
    }
    if (document.getElementById('website').value) {
      setStatus('送信できませんでした。入力内容をご確認ください。', true);
      return;
    }

    const payload = makePayload();
    const signature = JSON.stringify(payload);
    if (submission?.signature !== signature) {
      submission = { signature, id: createSubmissionId(), at: new Date().toISOString() };
    }
    payload.submission_id = submission.id;
    payload.submitted_at = submission.at;

    setSubmitting(true);
    setStatus('送信しています。このままお待ちください。');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      // Match the existing site’s URL-encoded Catch Hook request.
      const response = await fetch(endpoint.href, {
        method: 'POST',
        credentials: 'omit',
        body: new URLSearchParams(payload),
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Webhook delivery failed');

      try {
        window.recordGuideLead?.(submission.id);
      } catch {
        // Tracking must never prevent receipt of the guide.
      }
      submission = null;
      form.reset();
      window.location.assign('thanks.html');
    } catch (error) {
      setStatus(
        error.name === 'AbortError'
          ? '送信結果を確認できませんでした。時間をおいてもう一度お試しください。'
          : '送信できませんでした。時間をおいてもう一度お試しください。',
        true
      );
      setSubmitting(false);
      status.focus({ preventScroll: true });
    } finally {
      window.clearTimeout(timeout);
    }
  });

  button.disabled = false;
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    setSubmitting(false);
    setStatus('');
  });
})();
