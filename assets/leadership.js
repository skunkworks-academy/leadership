/* Progressive enhancements: public practice only; no account or grade storage. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const search = document.querySelector('#programme-search');
  const category = document.querySelector('#programme-category');
  const cards = [...document.querySelectorAll('[data-programme-card]')];
  function filterProgrammes() {
    const query = (search?.value || '').trim().toLocaleLowerCase('en-ZA');
    const selected = category?.value || 'all';
    let count = 0;
    cards.forEach(card => {
      const matches = (selected === 'all' || card.dataset.category === selected) && card.textContent.toLocaleLowerCase('en-ZA').includes(query);
      card.hidden = !matches;
      if (matches) count += 1;
    });
    const status = document.querySelector('#programme-count');
    if (status) status.textContent = `${count} ${count === 1 ? 'programme' : 'programmes'} shown`;
    const empty = document.querySelector('#no-programmes');
    if (empty) empty.hidden = count !== 0;
  }
  search?.addEventListener('input', filterProgrammes);
  category?.addEventListener('change', filterProgrammes);
  document.querySelector('#reset-programmes')?.addEventListener('click', () => {
    search.value = '';
    category.value = 'all';
    filterProgrammes();
    search.focus();
  });

  document.querySelectorAll('[data-knowledge-check]').forEach(form => {
    form.addEventListener('change', () => {
      const output = form.querySelector('[data-check-feedback]');
      output.textContent = '';
      output.classList.remove('is-correct');
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const chosen = form.querySelector('input:checked');
      const output = form.querySelector('[data-check-feedback]');
      if (!chosen) {
        output.textContent = 'Choose an answer before checking your reasoning.';
        form.querySelector('input')?.focus();
        return;
      }
      const correct = chosen.value === form.dataset.answer;
      output.textContent = `${correct ? 'That is the strongest response.' : 'Reconsider this response.'} ${form.dataset.feedback} This is practice feedback, not a recorded assessment.`;
      output.classList.toggle('is-correct', correct);
    });
  });

  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));

  const enquiry = document.querySelector('#enquiry-form');
  if (enquiry) {
    const fields = ['full-name', 'work-email', 'organisation', 'programme', 'group-size', 'delivery', 'goals'];
    const selector = enquiry.querySelector('#programme');
    const programmeId = new URL(window.location.href).searchParams.get('programme');
    if (programmeId && [...selector.options].some(option => option.value === programmeId)) selector.value = programmeId;
    const generated = document.querySelector('#enquiry-draft');
    const status = document.querySelector('#enquiry-status');
    const summary = document.querySelector('#form-errors');
    const errorList = document.querySelector('#form-error-list');

    function invalidateDraft() {
      generated.hidden = true;
      document.querySelector('#open-email').removeAttribute('href');
      status.textContent = '';
    }
    enquiry.addEventListener('input', invalidateDraft);
    enquiry.addEventListener('change', invalidateDraft);
    enquiry.addEventListener('submit', event => {
      event.preventDefault();
      errorList.replaceChildren();
      let errors = 0;
      fields.forEach(id => {
        const input = document.getElementById(id);
        const message = document.getElementById(`${id}-error`);
        const valid = input.checkValidity() && (!input.required || input.value.trim().length > 0);
        input.setAttribute('aria-invalid', String(!valid));
        if (message) message.textContent = valid ? '' : (id === 'work-email' ? 'Enter a valid work email address.' : `Complete ${document.querySelector(`label[for="${id}"]`).textContent.toLowerCase().replace(' *', '')}.`);
        if (!valid) {
          errors += 1;
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = `#${id}`;
          link.textContent = message.textContent;
          item.append(link);
          errorList.append(item);
        }
      });
      summary.hidden = errors === 0;
      if (errors) {
        invalidateDraft();
        summary.focus();
        return;
      }
      const value = id => document.getElementById(id).value.trim();
      const selected = selector.options[selector.selectedIndex];
      const subject = `Leadership programme enquiry: ${selected.textContent}`;
      const draft = `Hello Skunkworks Academy,\n\nI would like to discuss a leadership programme.\n\nName: ${value('full-name')}\nWork email: ${value('work-email')}\nOrganisation: ${value('organisation')}\nProgramme: ${selected.textContent}\nProgramme ID: ${value('programme')}\nGroup size: ${value('group-size')}\nPreferred delivery: ${value('delivery')}\n\nBusiness objective:\n${value('goals') || 'To be discussed.'}\n\nPlease confirm programme scope, facilitator availability, pricing and the next step.\n\nThank you.`;
      document.querySelector('#draft-text').value = draft;
      document.querySelector('#open-email').href = `mailto:training@skunkworks.africa?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
      generated.hidden = false;
      status.textContent = 'Your draft is ready to review. Nothing has been sent.';
      generated.focus();
    });
    document.querySelector('#copy-draft').addEventListener('click', async () => {
      const draft = document.querySelector('#draft-text');
      try {
        await navigator.clipboard.writeText(draft.value);
        status.textContent = 'Draft copied. Paste it into your email app and review before sending.';
      } catch {
        draft.focus();
        draft.select();
        status.textContent = 'Select and copy the draft below, then paste it into your email app.';
      }
    });
  }
})();
