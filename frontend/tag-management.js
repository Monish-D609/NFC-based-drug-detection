// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// ==========================================
//     CREATE TAG FUNCTIONALITY
// ==========================================

const createTagBtn = document.getElementById('createTagBtn');
const createClearBtn = document.getElementById('createClearBtn');

if (createTagBtn) {
    createTagBtn.addEventListener('click', async () => {
        const batchId = document.getElementById('createBatchId').value.trim();
        const expiry = document.getElementById('createExpiry').value;
        const drugName = document.getElementById('createDrugName').value.trim();
        const manufacturer = document.getElementById('createManufacturer').value.trim();
        const notes = document.getElementById('createNotes').value.trim();

        // Validation
        if (!batchId || !expiry) {
            showToast('Please fill in Batch ID and Expiry Date', 'error');
            return;
        }

        // Show loading state
        createTagBtn.disabled = true;
        createTagBtn.innerHTML = '<span class="loading"></span>Creating...';

        try {
            const response = await fetch(`${API_BASE_URL}/createTag`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    batchId,
                    expiry,
                    drugName: drugName || 'Not specified',
                    manufacturer: manufacturer || 'Not specified',
                    notes: notes || 'No notes'
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Show success result
                const resultBox = document.getElementById('createResult');
                const resultContent = document.getElementById('createResultContent');

                resultContent.innerHTML = `
                    <p><strong>✓ Tag created successfully!</strong></p>
                    <p><strong>Tag ID (UTID):</strong><br><span style="color: #28a745; font-weight: bold; word-break: break-all;">${data.tag.utid}</span></p>
                    <p><strong>Batch ID:</strong> ${data.tag.batchId}</p>
                    <p><strong>Expiry Date:</strong> ${new Date(data.tag.expiry).toLocaleDateString()}</p>
                    <p><strong>Created At:</strong> ${new Date(data.tag.createdAt).toLocaleString()}</p>
                    <div class="tag-details">
                        <p><strong>Full Tag Data:</strong></p>
                        <pre>${JSON.stringify(data.tag, null, 2)}</pre>
                    </div>
                `;

                resultBox.className = 'result-box show success';
                showToast('Tag created successfully!', 'success');

                // Clear form
                clearCreateForm();
                
                // Refresh statistics
                loadTagStatistics();
            } else {
                showToast(data.message || 'Failed to create tag', 'error');
                document.getElementById('createResult').className = 'result-box show error';
                document.getElementById('createResultContent').innerHTML = `<p>Error: ${data.message || 'Unknown error'}</p>`;
            }
        } catch (error) {
            console.error('Error creating tag:', error);
            showToast('Error: ' + error.message, 'error');
            document.getElementById('createResult').className = 'result-box show error';
            document.getElementById('createResultContent').innerHTML = `<p>Error: ${error.message}</p>`;
        } finally {
            createTagBtn.disabled = false;
            createTagBtn.innerHTML = 'Create Tag';
        }
    });
}

if (createClearBtn) {
    createClearBtn.addEventListener('click', clearCreateForm);
}

function clearCreateForm() {
    document.getElementById('createBatchId').value = '';
    document.getElementById('createExpiry').value = '';
    document.getElementById('createDrugName').value = '';
    document.getElementById('createManufacturer').value = '';
    document.getElementById('createNotes').value = '';
    document.getElementById('createResult').className = 'result-box';
}

// ==========================================
//     CHECK TAG FUNCTIONALITY
// ==========================================

const checkTagBtn = document.getElementById('checkTagBtn');
const checkClearBtn = document.getElementById('checkClearBtn');

if (checkTagBtn) {
    checkTagBtn.addEventListener('click', async () => {
        const tagId = document.getElementById('checkTagId').value.trim();
        const batchId = document.getElementById('checkBatchId').value.trim();
        const publicKey = document.getElementById('checkPublicKey').value.trim();

        // Validation
        if (!tagId) {
            showToast('Please enter a Tag ID', 'error');
            return;
        }

        // Show loading state
        checkTagBtn.disabled = true;
        checkTagBtn.innerHTML = '<span class="loading"></span>Checking...';

        try {
            const response = await fetch(`${API_BASE_URL}/verifyTag`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    utid: tagId,
                    batchId: batchId || undefined,
                    publicKey: publicKey || undefined
                })
            });

            const data = await response.json();

            if (response.ok && data.valid) {
                // Tag is valid
                const resultBox = document.getElementById('checkResult');
                const resultContent = document.getElementById('checkResultContent');

                resultContent.innerHTML = `
                    <p style="color: #28a745; font-weight: bold;">✓ Tag is VALID and AUTHENTIC</p>
                    <p><strong>Tag ID:</strong> ${data.tag.utid}</p>
                    <p><strong>Batch ID:</strong> ${data.tag.batchId}</p>
                    <p><strong>Expiry Date:</strong> ${new Date(data.tag.expiry).toLocaleDateString()}</p>
                    <p><strong>Status:</strong> ${data.tag.expiry > new Date() ? '✓ Not Expired' : '✗ Expired'}</p>
                    <p><strong>Created:</strong> ${new Date(data.tag.createdAt).toLocaleString()}</p>
                    <p><strong>Tamper Check:</strong> ✓ Passed</p>
                    <div class="tag-details">
                        <p><strong>Verification Details:</strong></p>
                        <pre>${JSON.stringify(data, null, 2)}</pre>
                    </div>
                `;

                resultBox.className = 'result-box show success';
                showToast('Tag is valid!', 'success');

            } else if (response.ok && !data.valid) {
                // Tag is invalid
                const resultBox = document.getElementById('checkResult');
                const resultContent = document.getElementById('checkResultContent');

                const reason = data.reason || 'Unknown reason';
                const isExpired = reason.includes('Expired') || reason.includes('expiry');

                resultContent.innerHTML = `
                    <p style="color: #dc3545; font-weight: bold;">✗ Tag is INVALID</p>
                    <p><strong>Reason:</strong> ${reason}</p>
                    ${data.tag ? `
                        <p><strong>Tag ID:</strong> ${data.tag.utid}</p>
                        <p><strong>Batch ID:</strong> ${data.tag.batchId}</p>
                        <p><strong>Expiry Date:</strong> ${new Date(data.tag.expiry).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> ${isExpired ? '✗ Expired' : 'Active'}</p>
                    ` : ''}
                    <div class="tag-details">
                        <p><strong>Response:</strong></p>
                        <pre>${JSON.stringify(data, null, 2)}</pre>
                    </div>
                `;

                resultBox.className = 'result-box show error';
                showToast('Tag is invalid: ' + reason, 'error');

            } else {
                // Error occurred
                const resultBox = document.getElementById('checkResult');
                const resultContent = document.getElementById('checkResultContent');

                resultContent.innerHTML = `
                    <p style="color: #dc3545; font-weight: bold;">⚠️ Error checking tag</p>
                    <p><strong>Message:</strong> ${data.message || 'Unknown error'}</p>
                    <div class="tag-details">
                        <pre>${JSON.stringify(data, null, 2)}</pre>
                    </div>
                `;

                resultBox.className = 'result-box show error';
                showToast('Error: ' + (data.message || 'Unknown error'), 'error');
            }

            // Refresh statistics
            loadTagStatistics();

        } catch (error) {
            console.error('Error checking tag:', error);
            const resultBox = document.getElementById('checkResult');
            const resultContent = document.getElementById('checkResultContent');

            resultContent.innerHTML = `<p style="color: #dc3545;"><strong>Error:</strong> ${error.message}</p>`;
            resultBox.className = 'result-box show error';
            showToast('Error: ' + error.message, 'error');
        } finally {
            checkTagBtn.disabled = false;
            checkTagBtn.innerHTML = 'Check Tag';
        }
    });
}

if (checkClearBtn) {
    checkClearBtn.addEventListener('click', clearCheckForm);
}

function clearCheckForm() {
    document.getElementById('checkTagId').value = '';
    document.getElementById('checkBatchId').value = '';
    document.getElementById('checkPublicKey').value = '';
    document.getElementById('checkResult').className = 'result-box';
}

// ==========================================
//     STATISTICS FUNCTIONALITY
// ==========================================

async function loadTagStatistics() {
    try {
        const response = await fetch(`${API_BASE_URL}/tags`);
        const data = await response.json();

        if (response.ok && data.tags) {
            const totalTags = data.tags.length;
            const validTags = data.tags.filter(tag => new Date(tag.expiry) > new Date()).length;

            document.getElementById('totalTagsCount').textContent = totalTags;
            document.getElementById('validTagsCount').textContent = validTags;
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load statistics on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTagStatistics();

    // Refresh statistics every 30 seconds
    setInterval(loadTagStatistics, 30000);

    // Set today's date as default expiry
    const today = new Date();
    const nextYear = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
    document.getElementById('createExpiry').valueAsDate = nextYear;
});
