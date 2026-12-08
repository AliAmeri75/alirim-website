// Pilot form that needs no outside service: it writes the request as an email
// in the visitor's own email app, addressed to ALIRIM, ready to send.
(function () {
  const form = document.querySelector('.pilot-form');
  if (!form) return;
  const panel = document.getElementById('pilot-status');
  const to = form.dataset.recipient;
  const subject = 'ALIRIM pilot request';

  function requestText(data) {
    return [
      'Name: ' + data.get('name'),
      'Job title / role: ' + data.get('job_title'),
      'Organisation: ' + data.get('company'),
      'Email: ' + data.get('email'),
      '',
      'What I would like to explore:',
      data.get('message'),
      '',
      'Sent from the ALIRIM website pilot form.',
    ].join('\n');
  }

  function links(body) {
    const s = encodeURIComponent(subject), b = encodeURIComponent(body), t = encodeURIComponent(to);
    return {
      mail: 'mailto:' + to + '?subject=' + s + '&body=' + b,
      gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + t + '&su=' + s + '&body=' + b,
      outlook: 'https://outlook.office.com/mail/deeplink/compose?to=' + t + '&subject=' + s + '&body=' + b,
    };
  }

  form.addEventListener('submit', function (event) {
    if (!form.checkValidity()) return;          // the browser shows what is missing
    event.preventDefault();
    const body = requestText(new FormData(form));
    const link = links(body);
    panel.innerHTML =
      '<strong>Almost done: your email is ready.</strong> Your email app should open with your request ' +
      'written and addressed to ' + to + '. Please press <em>Send</em> there.' +
      '<span class="status-actions">' +
      '<a class="button small" href="' + link.mail + '">Open my email app</a>' +
      '<a class="button small secondary" href="' + link.gmail + '" target="_blank" rel="noopener">Use Gmail</a>' +
      '<a class="button small secondary" href="' + link.outlook + '" target="_blank" rel="noopener">Use Outlook</a>' +
      '<button class="button small secondary" type="button" data-copy>Copy my request</button></span>' +
      '<span class="form-note">No email app? Copy your request and send it to <a href="mailto:' + to + '">' + to + '</a>.</span>';
    panel.hidden = false;
    panel.focus();
    panel.querySelector('[data-copy]').addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText('To: ' + to + '\nSubject: ' + subject + '\n\n' + body);
        this.textContent = 'Copied ✓';
      } catch (error) {
        this.textContent = 'Copy not available';
      }
    });
    window.location.href = link.mail;
  });
})();
