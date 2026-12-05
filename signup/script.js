const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

const supabaseClient =
  SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
  SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
  window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const MECHANICAL_DEPT = '70 - Mechanical Technology';
const MIN_YEAR = 1955;

// Populate Passing Year (Current Year down to 1955) & Session (Current Year-Next down to 1955-56)
const currentYear = new Date().getFullYear();
const passingYearSelect = document.getElementById('passingYear');
const sessionSelect = document.getElementById('sessionSelect');

for (let y = currentYear; y >= MIN_YEAR; y--) {
  const yearOpt = document.createElement('option');
  yearOpt.value = String(y);
  yearOpt.textContent = String(y);
  passingYearSelect.appendChild(yearOpt);

  const nextTwoDigits = String((y + 1) % 100).padStart(2, '0');
  const sessionLabel = `${y}-${nextTwoDigits}`;
  const sessionOpt = document.createElement('option');
  sessionOpt.value = sessionLabel;
  sessionOpt.textContent = sessionLabel;
  sessionSelect.appendChild(sessionOpt);
}

// Role Switcher
const roleBtns = document.querySelectorAll('.role-btn');
const roleInput = document.getElementById('roleInput');
const studentFields = document.getElementById('studentFields');
const teacherFields = document.getElementById('teacherFields');
const formStatus = document.getElementById('formStatus');

roleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    roleBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const role = btn.dataset.role;
    roleInput.value = role;
    formStatus.className = 'status-box';
    formStatus.textContent = '';

    if (role === 'student') {
      studentFields.classList.remove('hidden');
      teacherFields.classList.add('hidden');
    } else {
      studentFields.classList.add('hidden');
      teacherFields.classList.remove('hidden');
    }
  });
});

// Email Validation (@gmail.com or @yahoo.com only)
const emailInput = document.getElementById('email');
const emailWarning = document.getElementById('emailWarning');

function isValidGmailOrYahoo(val) {
  const cleaned = val.trim().toLowerCase();
  return /^[a-z0-9._%+-]+@(gmail\.com|yahoo\.com)$/.test(cleaned);
}

function validateEmailField() {
  const val = emailInput.value.trim();
  if (!val) {
    emailWarning.classList.remove('show');
    return false;
  }
  if (!isValidGmailOrYahoo(val)) {
    emailWarning.classList.add('show');
    return false;
  }
  emailWarning.classList.remove('show');
  return true;
}

emailInput.addEventListener('blur', validateEmailField);
emailInput.addEventListener('input', () => {
  if (emailWarning.classList.contains('show')) {
    validateEmailField();
  }
});

// Student Department Validation + Auto Reset to "Please Select"
const studentDept = document.getElementById('studentDept');
const studentDeptWarning = document.getElementById('studentDeptWarning');

studentDept.addEventListener('change', () => {
  const val = studentDept.value;
  if (!val) {
    studentDeptWarning.classList.remove('show');
    return;
  }
  if (val !== MECHANICAL_DEPT) {
    studentDeptWarning.classList.add('show');
    studentDept.value = '';
  } else {
    studentDeptWarning.classList.remove('show');
  }
});

// Teacher Designation (Principal / Vice-Principal closes Technology dropdown)
const designationSelect = document.getElementById('designationSelect');
const teacherTechGroup = document.getElementById('teacherTechGroup');
const teacherDept = document.getElementById('teacherDept');
const teacherDeptWarning = document.getElementById('teacherDeptWarning');

designationSelect.addEventListener('change', () => {
  const desig = designationSelect.value;
  if (desig === 'Principal' || desig === 'Vice-Principal') {
    teacherTechGroup.classList.add('hidden');
    teacherDept.value = MECHANICAL_DEPT;
    teacherDeptWarning.classList.remove('show');
  } else {
    teacherTechGroup.classList.remove('hidden');
  }
});

teacherDept.addEventListener('change', () => {
  const val = teacherDept.value;
  if (!val) {
    teacherDeptWarning.classList.remove('show');
    return;
  }
  if (val !== MECHANICAL_DEPT) {
    teacherDeptWarning.classList.add('show');
  } else {
    teacherDeptWarning.classList.remove('show');
  }
});

function showStatus(msg, type) {
  formStatus.textContent = msg;
  formStatus.className = `status-box ${type}`;
}

// If user already has an active Supabase session, route to their registration page
if (supabaseClient) {
  supabaseClient.auth.getSession().then(({ data }) => {
    const user = data?.session?.user;
    if (user && window.AlumniAuthRedirect) {
      const role = user.user_metadata?.role || 'student';
      window.location.href = window.AlumniAuthRedirect.getRegistrationUrl(role);
    }
  });
}

// Form Submit with Supabase Auth Sign Up
const signupForm = document.getElementById('signupForm');
const submitBtn = document.getElementById('submitBtn');

signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formStatus.className = 'status-box';

  const fullName = document.getElementById('fullName').value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const role = roleInput.value;

  if (!fullName) {
    showStatus('Please enter your full name.', 'error');
    return;
  }

  if (!isValidGmailOrYahoo(email)) {
    emailWarning.classList.add('show');
    emailInput.focus();
    return;
  }

  if (password.length < 6) {
    showStatus('Password must be at least 6 characters.', 'error');
    return;
  }

  const metadata = {
    full_name: fullName,
    role: role,
    department: MECHANICAL_DEPT
  };

  if (role === 'student') {
    const dept = studentDept.value;
    const passingYear = passingYearSelect.value;
    const sessionVal = sessionSelect.value;

    if (dept !== MECHANICAL_DEPT) {
      studentDeptWarning.classList.add('show');
      studentDept.value = '';
      showStatus('Other Departments are not allowed', 'error');
      return;
    }
    if (!passingYear || !sessionVal) {
      showStatus('Please select both Passing Year and Session.', 'error');
      return;
    }
    metadata.passing_year = passingYear;
    metadata.session = sessionVal;
  } else {
    const desig = designationSelect.value;
    const tDept =
      desig === 'Principal' || desig === 'Vice-Principal'
        ? MECHANICAL_DEPT
        : teacherDept.value;

    if (!desig) {
      showStatus('Please select your designation.', 'error');
      return;
    }
    if (desig !== 'Principal' && desig !== 'Vice-Principal' && tDept !== MECHANICAL_DEPT) {
      teacherDeptWarning.classList.add('show');
      showStatus('Other Departments are not allowed', 'error');
      return;
    }
    metadata.designation = desig;
    metadata.department = MECHANICAL_DEPT;
  }

  if (!supabaseClient) {
    showStatus('Supabase URL এবং Anon Key সেট করা হলে অ্যাকাউন্ট তৈরি হবে।', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Creating Account...';

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      emailRedirectTo: `${window.location.origin}/login/index.html`
    }
  });

  submitBtn.disabled = false;
  submitBtn.textContent = 'Sign Up';

  if (error) {
    showStatus(error.message, 'error');
    return;
  }

  // If email confirmation is disabled in Supabase, session is returned immediately
  if (data?.session && window.AlumniAuthRedirect) {
    showStatus('Account created! Redirecting to registration...', 'success');
    setTimeout(() => {
      window.location.href = window.AlumniAuthRedirect.getRegistrationUrl(role);
    }, 1000);
  } else {
    showStatus('Sign up successful! Verify your email or proceed to Login.', 'success');
    signupForm.reset();
  }
});

// Social Sign Up via Supabase OAuth
document.querySelectorAll('.social-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (!supabaseClient) {
      showStatus('Supabase URL এবং Anon Key সেট করুন।', 'error');
      return;
    }
    const provider = btn.dataset.provider;
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/login/index.html`
      }
    });
    if (error) {
      showStatus(error.message, 'error');
    }
  });
});
