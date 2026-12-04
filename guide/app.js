(() => {
  'use strict';

  const FORM_TYPE = 'guide_download';
  const FORM_ID = 'phone-guide-download';
  const POLICY_URL = 'https://012grp.co.jp/policy';
  const DOWNLOAD_URL = 'https://cloud-ph-ivr.com/guide/downloads/phone-workplace-guide.pdf';
  const REQUEST_TIMEOUT_MS = 20000;
  const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const META_SOURCES = ['meta', 'facebook', 'fb', 'instagram', 'ig', 'messenger', 'threads', 'an'];
  // MIC's area code list, as of March 1, 2026.
  // https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/shigai_list.html
  const JAPANESE_AREA_CODES = new Set([
    '03', '04', '06',
    '011', '015', '017', '018', '019', '022', '023', '024', '025', '026', '027',
    '028', '029', '042', '043', '044', '045', '046', '047', '048', '049', '052',
    '053', '054', '055', '058', '059', '072', '073', '075', '076', '077', '078',
    '079', '082', '083', '084', '086', '087', '088', '089', '092', '093', '095',
    '096', '097', '098', '099',
    '0123', '0124', '0125', '0126', '0133', '0134', '0135', '0136', '0137', '0138', '0139',
    '0142', '0143', '0144', '0145', '0146', '0152', '0153', '0154', '0155', '0156', '0157',
    '0158', '0162', '0163', '0164', '0165', '0166', '0167', '0172', '0173', '0174', '0175',
    '0176', '0178', '0179', '0182', '0183', '0184', '0185', '0186', '0187', '0191', '0192',
    '0193', '0194', '0195', '0197', '0198', '0220', '0223', '0224', '0225', '0226', '0228',
    '0229', '0233', '0234', '0235', '0237', '0238', '0240', '0241', '0242', '0243', '0244',
    '0246', '0247', '0248', '0250', '0254', '0255', '0256', '0257', '0258', '0259', '0260',
    '0261', '0263', '0264', '0265', '0266', '0267', '0268', '0269', '0270', '0274', '0276',
    '0277', '0278', '0279', '0280', '0282', '0283', '0284', '0285', '0287', '0288', '0289',
    '0291', '0293', '0294', '0295', '0296', '0297', '0299', '0422', '0428', '0436', '0438',
    '0439', '0460', '0463', '0465', '0466', '0467', '0470', '0475', '0476', '0478', '0479',
    '0480', '0493', '0494', '0495', '0531', '0532', '0533', '0536', '0537', '0538', '0539',
    '0544', '0545', '0547', '0548', '0550', '0551', '0553', '0554', '0555', '0556', '0557',
    '0558', '0561', '0562', '0563', '0564', '0565', '0566', '0567', '0568', '0569', '0572',
    '0573', '0574', '0575', '0576', '0577', '0578', '0581', '0584', '0585', '0586', '0587',
    '0594', '0595', '0596', '0597', '0598', '0599', '0721', '0725', '0735', '0736', '0737',
    '0738', '0739', '0740', '0742', '0743', '0744', '0745', '0746', '0747', '0748', '0749',
    '0761', '0763', '0765', '0766', '0767', '0768', '0770', '0771', '0772', '0773', '0774',
    '0776', '0778', '0779', '0790', '0791', '0794', '0795', '0796', '0797', '0798', '0799',
    '0820', '0823', '0824', '0826', '0827', '0829', '0833', '0834', '0835', '0836', '0837',
    '0838', '0845', '0846', '0847', '0848', '0852', '0853', '0854', '0855', '0856', '0857',
    '0858', '0859', '0863', '0865', '0866', '0867', '0868', '0869', '0875', '0877', '0879',
    '0880', '0883', '0884', '0885', '0887', '0889', '0892', '0893', '0894', '0895', '0896',
    '0897', '0898', '0920', '0930', '0940', '0942', '0943', '0944', '0946', '0947', '0948',
    '0949', '0950', '0952', '0954', '0955', '0956', '0957', '0959', '0964', '0965', '0966',
    '0967', '0968', '0969', '0972', '0973', '0974', '0977', '0978', '0979', '0980', '0982',
    '0983', '0984', '0985', '0986', '0987', '0993', '0994', '0995', '0996', '0997',
    '01267', '01372', '01374', '01377', '01392', '01397', '01398', '01456', '01457', '01466', '01547',
    '01558', '01564', '01586', '01587', '01632', '01634', '01635', '01648', '01654', '01655', '01656',
    '01658', '04992', '04994', '04996', '04998', '05769', '05979', '07468', '08387', '08388', '08396',
    '08477', '08512', '08514', '09802', '09912', '09913', '09969',
  ]);
  // Longer area codes whose prefixes also occur in shorter areas in the MIC's
  // published exchange tables, including blocks marked unused.
  // https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/number_shitei.html
  const OVERLAPPING_JAPANESE_AREA_CODES = new Set([
    '0154', '0155', '0223', '0255', '0256', '0257', '0258', '0264', '0278', '0283', '0289',
    '0293', '042', '0422', '0428', '047', '0470', '0539', '05979', '0599', '0794', '0795',
    '0796', '0824', '0829', '0836', '0837', '08396', '0863', '0865', '0866', '0867', '0868',
    '0869', '0993', '0994',
  ]);
  const JAPANESE_SERVICE_NUMBER_PREFIX = /^0(?:120|170|180|570|800|990)/;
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

  function hasInvalidLandlineExchange(number) {
    if (JAPANESE_SERVICE_NUMBER_PREFIX.test(number)) return false;
    for (let length = 5; length >= 2; length--) {
      const areaCode = number.slice(0, length);
      if (!JAPANESE_AREA_CODES.has(areaCode)) continue;
      return number[length] < '2' && !OVERLAPPING_JAPANESE_AREA_CODES.has(areaCode);
    }
    return false;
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
      if (!usesElevenDigits && hasInvalidLandlineExchange(number)) {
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
