// Pilot form: send through FormSubmit without leaving the page, show a clear
// result, and fall back to a prefilled email if the service cannot deliver.
(function () {
  const form = document.querySelector('.pilot-form');
  if (!form || !window.fetch) return;            // no JS: the normal form post still works
  const status = document.getElementById('pilot-status');
  const button = form.querySelector('button[type="submit"]');
  const recipient = form.dataset.recipient;
  const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');

  function show(kind, html) {
    status.className = 'form-status ' + kind;
    status.innerHTML = html;
    status.hidden = false;
    status.focus();
  }

  function mailtoLink(data) {
    const lines = [
      'Name: ' + data.get('name'),
      'Job title / role: ' + data.get('job_title'),
      'Organisation: ' + data.get('company'),
      'Email: ' + data.get('email'),
      '',
      'What I would like to explore:',
      data.get('message'),
    ];
    return 'mailto:' + recipient + '?subject=' + encodeURIComponent('ALIRIM pilot request') +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }

  function fallback(data, reason) {
    show('error',
      '<strong>Your request could not be sent automatically.</strong> ' + reason +
      ' <a class="button small" href="' + mailtoLink(data) + '">Send it by email instead →</a>' +
      '<span class="form-note">Your answers are filled in for you; just press Send in your email app.</span>');
  }

  form.addEventListener('submit', async function (event) {
    if (!form.checkValidity()) return;           // let the browser show what is missing
    event.preventDefault();
    const data = new FormData(form);
    if (data.get('_honey')) return;              // spam bot
    button.disabled = true;
    button.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
      });
      const result = await response.json().catch(() => ({}));
      const ok = response.ok && (result.success === true || result.success === 'true');
      if (ok) {
        window.location.href = form.querySelector('[name="_next"]').value;
        return;
      }
      const message = String(result.message || '');
      fallback(data, /activat/i.test(message)
        ? 'The form is waiting for the site owner to activate it.'
        : 'The form service did not accept it' + (message ? ' (' + message.replace(/[<>]/g, '') + ')' : '') + '.');
    } catch (error) {
      fallback(data, 'The form service could not be reached.');
    } finally {
      button.disabled = false;
      button.textContent = 'Send Pilot Request →';
    }
  });
})();
