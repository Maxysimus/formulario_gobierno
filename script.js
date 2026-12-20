// Referencias a los elementos principales del formulario.
const form = document.querySelector('#registration-form');
const successMessage = document.querySelector('#success-message');
const documentType = document.querySelector('#document-type');
const documentNumber = document.querySelector('#document-number');
const password = document.querySelector('#password');
const passwordConfirmation = document.querySelector('#password-confirmation');
const email = document.querySelector('#email');
const emailConfirmation = document.querySelector('#email-confirmation');

// Nombres utilizados para construir los mensajes de validación.
const fieldNames = {
  'first-name': 'Nombre',
  'last-name-1': 'Primer apellido',
  'birth-date': 'Fecha de nacimiento',
  'document-type': 'Tipo de documento',
  'document-number': 'Número de documento',
  password: 'Contraseña',
  'password-confirmation': 'Confirmación de contraseña',
  email: 'Correo electrónico',
  'email-confirmation': 'Confirmación del correo electrónico',
  phone: 'Teléfono móvil',
  privacy: 'Aceptación de la política de privacidad',
  accuracy: 'Declaración de veracidad'
};

// Marca un campo como no válido y muestra su mensaje de error.
function setError(field, message) {
  field.setAttribute('aria-invalid', 'true');
  const error = document.querySelector(`#${field.id}-error`);
  if (error) {
    error.textContent = message;
  }
}

// Elimina el estado de error y limpia el mensaje asociado.
function clearError(field) {
  field.removeAttribute('aria-invalid');
  const error = document.querySelector(`#${field.id}-error`);
  if (error) {
    error.textContent = '';
  }
}

// Valida el tipo y la letra de control de un DNI o NIE.
function validateDocument() {
  const value = documentNumber.value.trim().toUpperCase();
  documentNumber.value = value;

  if (!documentType.value) {
    setError(documentType, 'Seleccione un tipo de documento.');
    return false;
  }

  clearError(documentType);

  if (!value) {
    setError(documentNumber, 'Introduzca el número de documento.');
    return false;
  }

  const patterns = {
    dni: /^[0-9]{8}[TRWAGMYFPDXBNJZSQVHLCKE]$/,
    nie: /^[XYZ][0-9]{7}[TRWAGMYFPDXBNJZSQVHLCKE]$/
  };
  const letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const normalized = value[0] === 'X' ? `0${value.slice(1)}` : value[0] === 'Y' ? `1${value.slice(1)}` : value[0] === 'Z' ? `2${value.slice(1)}` : value;
  const expectedLetter = letters[Number(normalized.slice(0, -1)) % 23];

  if (!patterns[documentType.value].test(value) || value.at(-1) !== expectedLetter) {
    setError(documentNumber, documentType.value === 'dni' ? 'El DNI introducido no es válido.' : 'El NIE introducido no es válido.');
    return false;
  }

  clearError(documentNumber);
  return true;
}

// Comprueba que la contraseña tenga mayúsculas, minúsculas, números y longitud válida.
function validatePassword() {
  const value = password.value;
  const strongEnough = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

  if (!strongEnough.test(value)) {
    setError(password, 'Use 8 caracteres con mayúscula, minúscula y número.');
    return false;
  }

  clearError(password);
  return true;
}

// Comprueba que la confirmación de contraseña no esté vacía y coincida.
function validatePasswordConfirmation() {
  if (!passwordConfirmation.value) {
    setError(passwordConfirmation, 'Repita la contraseña.');
    return false;
  }

  if (passwordConfirmation.value !== password.value) {
    setError(passwordConfirmation, 'Las contraseñas no coinciden.');
    return false;
  }

  clearError(passwordConfirmation);
  return true;
}

// Comprueba que la confirmación del correo electrónico coincida con el correo original.
function validateEmailConfirmation() {
  if (!emailConfirmation.value) {
    setError(emailConfirmation, 'Repita el correo electrónico.');
    return false;
  }

  if (emailConfirmation.value.trim().toLowerCase() !== email.value.trim().toLowerCase()) {
    setError(emailConfirmation, 'Los correos electrónicos no coinciden.');
    return false;
  }

  clearError(emailConfirmation);
  return true;
}

// Ejecuta la validación básica del navegador para campos obligatorios y formatos.
function validateField(field) {
  clearError(field);

  if (field.required && !field.checkValidity()) {
    const label = fieldNames[field.id] || 'Este campo';
    setError(field, field.type === 'checkbox' ? `Debe aceptar ${label.toLowerCase()}.` : `Revise ${label.toLowerCase()}.`);
    return false;
  }

  if (field.type === 'email' && field.value && !field.checkValidity()) {
    setError(field, 'Introduzca una dirección de correo válida.');
    return false;
  }

  if (field.type === 'tel' && field.value && !field.checkValidity()) {
    setError(field, 'Introduzca un teléfono válido.');
    return false;
  }

  return true;
}

// Permite mostrar u ocultar cada contraseña al pulsar su botón correspondiente.
document.querySelectorAll('.password-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.querySelector(`#${button.dataset.target}`);
    const isPassword = target.type === 'password';
    target.type = isPassword ? 'text' : 'password';
    button.textContent = isPassword ? 'Ocultar' : 'Mostrar';
    button.setAttribute('aria-label', isPassword ? 'Ocultar contraseña' : 'Mostrar contraseña');
  });
});

// Evita el envío real, valida todos los campos y muestra el resultado.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  successMessage.hidden = true;

  const fields = [...form.querySelectorAll('input, select')];
  const basicValidation = fields.map(validateField).every(Boolean);
  const customValidation = [
    validateDocument(),
    validatePassword(),
    validatePasswordConfirmation(),
    validateEmailConfirmation()
  ].every(Boolean);

  if (!basicValidation || !customValidation) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();
    return;
  }

  successMessage.hidden = false;
  successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Elimina los errores y oculta el mensaje de éxito.
form.addEventListener('reset', () => {
  window.setTimeout(() => {
    form.querySelectorAll('[aria-invalid="true"]').forEach(clearError);
    successMessage.hidden = true;
  });
});

// Valida el documento automáticamente al cambiar el tipo o al salir del campo.
documentType.addEventListener('change', () => {
  clearError(documentType);
  if (documentNumber.value) {
    validateDocument();
  }
});

// Comprueba los campos especiales cuando el usuario abandona el campo.
documentNumber.addEventListener('blur', validateDocument);
password.addEventListener('blur', validatePassword);
passwordConfirmation.addEventListener('blur', validatePasswordConfirmation);
emailConfirmation.addEventListener('blur', validateEmailConfirmation);

// Cuando un campo marcado como inválido cambia, repite su validación básica.
form.querySelectorAll('input, select').forEach((field) => {
  field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) {
      validateField(field);
    }
  });
});
