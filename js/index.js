document.querySelector('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const emailInput = document.getElementById('username');
    const email = emailInput.value.trim();
    const resultCont = document.getElementById('resultCont');
    const submitBtn = document.getElementById('submitBtn');
    
    // Disable submit button during validation
    submitBtn.disabled = true;
    submitBtn.value = 'Validating...';
    
    // Show loading message
    resultCont.innerHTML = '<p style="color: #667eea;">Validating email...</p>';
    
    // Perform validation
    const result = await validateEmail(email);
    
    // Display results
    displayResults(result);
    
    // Re-enable submit button
    submitBtn.disabled = false;
    submitBtn.value = 'Submit';
});

// Email validation function
async function validateEmail(email) {
    const result = {
        email: email,
        isValid: false,
        checks: {}
    };
    
    // 1. Basic format validation using regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    result.checks.formatValid = emailRegex.test(email);
    
    // 2. Check for common typos in domains
    const commonDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
    const emailDomain = email.split('@')[1]?.toLowerCase();
    result.checks.domain = emailDomain || 'No domain found';
    
    // 3. Check local part (before @)
    const localPart = email.split('@')[0];
    result.checks.localPartValid = localPart.length > 0 && localPart.length <= 64;
    
    // 4. Check domain part (after @)
    const domainPart = email.split('@')[1];
    if (domainPart) {
        result.checks.domainHasDot = domainPart.includes('.');
        result.checks.domainLengthValid = domainPart.length > 0 && domainPart.length <= 255;
        
        // Check TLD (top-level domain)
        const tld = domainPart.split('.').pop();
        result.checks.tldValid = tld.length >= 2;
    }
    
    // 5. Check for consecutive dots
    result.checks.noConsecutiveDots = !email.includes('..');
    
    // 6. Check for spaces
    result.checks.noSpaces = !email.includes(' ');
    
    // 7. Check if starts or ends with dot or @
    result.checks.validStartEnd = !email.startsWith('.') && !email.endsWith('.') && 
                                   !email.startsWith('@') && !email.endsWith('@');
    
    // Overall validation
    result.isValid = result.checks.formatValid && 
                     result.checks.localPartValid && 
                     result.checks.domainHasDot && 
                     result.checks.domainLengthValid && 
                     result.checks.tldValid &&
                     result.checks.noConsecutiveDots &&
                     result.checks.noSpaces &&
                     result.checks.validStartEnd;
    
    // Add suggestions for common issues
    if (!result.isValid) {
        result.suggestions = [];
        if (!result.checks.formatValid) {
            result.suggestions.push('Email format is incorrect. Make sure it follows: username@domain.com');
        }
        if (!result.checks.domainHasDot) {
            result.suggestions.push('Domain must contain at least one dot (e.g., example.com)');
        }
        if (!result.checks.noSpaces) {
            result.suggestions.push('Email cannot contain spaces');
        }
        if (!result.checks.noConsecutiveDots) {
            result.suggestions.push('Email cannot contain consecutive dots (..)');
        }
    }
    
    return result;
}

// Display validation results
function displayResults(result) {
    const resultCont = document.getElementById('resultCont');
    
    let html = `
        <div class="result-item">
            <strong>Email:</strong> ${result.email}
        </div>
        <div class="result-item">
            <strong>Status:</strong> 
            <span class="${result.isValid ? 'valid' : 'invalid'}">
                ${result.isValid ? '✓ Valid' : '✗ Invalid'}
            </span>
        </div>
        <div class="result-item">
            <strong>Domain:</strong> ${result.checks.domain}
        </div>
    `;
    
    // Add validation checks
    html += `<div class="result-item"><strong>Validation Checks:</strong></div>`;
    html += `<div style="padding-left: 20px;">`;
    
    const checkLabels = {
        formatValid: 'Format',
        localPartValid: 'Username (local part)',
        domainHasDot: 'Domain has dot',
        domainLengthValid: 'Domain length',
        tldValid: 'Top-level domain',
        noConsecutiveDots: 'No consecutive dots',
        noSpaces: 'No spaces',
        validStartEnd: 'Valid start/end'
    };
    
    for (const [key, label] of Object.entries(checkLabels)) {
        if (result.checks[key] !== undefined) {
            const status = result.checks[key] ? '✓' : '✗';
            const className = result.checks[key] ? 'valid' : 'invalid';
            html += `<div class="result-item"><span class="${className}">${status}</span> ${label}</div>`;
        }
    }
    
    html += `</div>`;
    
    // Add suggestions if invalid
    if (!result.isValid && result.suggestions) {
        html += `<div class="result-item"><strong>Suggestions:</strong></div>`;
        html += `<div style="padding-left: 20px; color: #dc3545;">`;
        result.suggestions.forEach(suggestion => {
            html += `<div class="result-item">• ${suggestion}</div>`;
        });
        html += `</div>`;
    }
    
    resultCont.innerHTML = html;
}