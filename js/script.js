document.addEventListener('DOMContentLoaded', () => {
    initPageTransitions();
    initScrollAnimations();
    initRankingAnimation();
    initHeroDashboardInteraction();
});

function initPageTransitions() {
    const overlay = document.querySelector('.page-transition-overlay');
    const wrapper = document.querySelector('.page-content-wrapper');

    if (overlay && wrapper) {
        // Fade in page
        setTimeout(() => {
            overlay.classList.add('fade-out');
            wrapper.classList.add('loaded');
        }, 100);

        // Handle outing transitions
        document.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');

                // Only for internal links, not hashes or externals
                if (href && !href.startsWith('#') && !href.startsWith('http') && href !== '' && !link.hasAttribute('target')) {
                    e.preventDefault();
                    overlay.classList.remove('fade-out');
                    wrapper.classList.remove('loaded');

                    setTimeout(() => {
                        window.location.href = href;
                    }, 500); // Match CSS transition timing
                }
            });
        });
    }
}

function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px', // Trigger slightly before element comes fully into view
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // animating once is usually cleaner for landing pages
            }
        });
    }, observerOptions);

    // Elements to animate
    const elementsToAnimate = document.querySelectorAll('.fade-in-section');
    elementsToAnimate.forEach(el => observer.observe(el));
}

function initRankingAnimation() {
    const rankingWidget = document.querySelector('.ranking-widget');
    if (!rankingWidget) return;

    const rankingBody = document.getElementById('ranking-body');
    const uploadState = document.getElementById('ranking-upload-state');
    const progressFill = uploadState.querySelector('.upload-progress-fill');
    const listContainer = document.getElementById('ranking-list-container');
    const loadingText = document.querySelector('.ranking-loading');

    // Final Data
    const leadsData = [
        { rank: 1, name: 'Alex Thompson', company: 'Acme Corp', score: 98, status: 'Hot', statusClass: 'hot' },
        { rank: 2, name: 'Maria Garcia', company: 'TechStart', score: 95, status: 'Hot', statusClass: 'hot' },
        { rank: 3, name: 'John Smith', company: 'DataFlow', score: 88, status: 'Hot', statusClass: 'hot' },
        { rank: 4, name: 'Sarah Lee', company: 'CloudNine', score: 82, status: 'Hot', statusClass: 'hot' },
        { rank: 5, name: 'Mike Chen', company: 'InnoTech', score: 75, status: 'Warm', statusClass: 'warm' }
    ];

    // Observer to start animation when visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                runAnimationSequence();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(rankingWidget);

    function runAnimationSequence() {
        // Reset State
        progressFill.style.transition = 'width 1.5s ease-out';
        progressFill.style.width = '0%';
        uploadState.style.display = 'flex';
        listContainer.style.opacity = '0';
        loadingText.textContent = 'Uploading leads.csv...';

        // Brief delay to allow UI to reset before starting animation
        setTimeout(() => {
            // Step 1: Animate Upload Progress (0s - 1.5s)
            progressFill.style.width = '100%';

            setTimeout(() => {
                // Step 2: Switch to "Analyzing" (List appears, scrambled, generic status)
                uploadState.style.display = 'none';
                listContainer.style.opacity = '1';
                loadingText.textContent = 'Analyzing leads...';

                // Render scrambled list
                const scrambled = [...leadsData].sort(() => Math.random() - 0.5);
                renderList(scrambled, true); // true = analyzing mode

            }, 1500);

            setTimeout(() => {
                // Step 3: Switch to "Ranked" (Sorted, real scores)
                renderList(leadsData, false); // false = final mode
                loadingText.innerHTML = '<span style="color: #10B981;">✓</span> Analysis complete';

                // Step 4: Loop - Reset and restart after a delay
                setTimeout(() => {
                    // Reset styling for the instant snap-back
                    progressFill.style.transition = 'none';
                    progressFill.style.width = '0%';

                    requestAnimationFrame(() => {
                        runAnimationSequence();
                    });
                }, 2500); // 2.5s visible duration for final state

            }, 3000); // 1.5s upload + 1.5s analyzing
        }, 100);
    }

    function renderList(data, isAnalyzing) {
        let html = '';
        data.forEach((item, index) => {
            let displayRank = isAnalyzing ? '?' : item.rank;

            // Medal Logic
            if (!isAnalyzing) {
                if (item.rank === 1) displayRank = '🥇';
                else if (item.rank === 2) displayRank = '🥈';
                else if (item.rank === 3) displayRank = '🥉';
            }

            const displayScore = isAnalyzing ? '...' : item.score;
            const displayStatus = isAnalyzing ? 'Analyzing...' : item.status;
            const statusClass = isAnalyzing ? '' : item.statusClass; // No color in analyzing
            const rowClass = isAnalyzing ? 'ranking-card analyzing' : 'ranking-card';

            html += `
            <div class="${rowClass} fade-enter" style="animation-delay: ${index * 0.05}s">
                <div class="rank-badge-box">${displayRank}</div>
                <div class="rank-info">
                    <span class="rank-name">${item.name}</span>
                    <span class="rank-company-inline"> · ${item.company}</span>
                </div>
                <div class="rank-metrics">
                    ${isAnalyzing ?
                    `<div class="rank-status">Analyzing...</div>` :
                    `<span style="color: #10B981; font-weight: bold; font-size: 1.1rem;">✓</span>`
                }
                </div>
            </div>
            `;
        });
        listContainer.innerHTML = html;
    }
}

function initHeroDashboardInteraction() {
    const leadCards = document.querySelectorAll('.dm-lead-card');
    const detailsPanel = document.getElementById('dm-details-panel');
    const closeBtn = document.getElementById('d-close');

    if (!detailsPanel || !closeBtn) return;

    // Panel elements
    const dImg = document.getElementById('d-avatar');
    const dName = document.getElementById('d-name');
    const dRole = document.getElementById('d-role');
    const dContact = document.getElementById('d-contact');
    const dSignals = document.getElementById('d-signals');

    const leadData = {
        'lead-rachel': {
            name: 'Rachel Torres',
            role: 'Chief Compliance Officer · Vise',
            img: 'assets/images/avatar_rachel.png',
            linkedin: '#', phone: '#', email: '#',
            signals: [
                { title: 'Upcoming SEC Examination', text: 'RIA registered in 2023, first SEC exam scheduled Q2 2026.', tags: ['SEC IAPD', 'Company Filing'] },
                { title: 'Recent Series B', text: 'Raised $65M Series B, scaling advisory operations.', tags: ['TechCrunch'] }
            ]
        },
        'lead-michael': {
            name: 'Michael Oduya',
            role: 'Head of Compliance · Titan',
            img: 'assets/images/avatar_michael.png',
            linkedin: '#', phone: '#', email: '#',
            signals: [
                { title: 'Hiring Signal', text: 'Currently looking for 2 compliance analysts to join the Titan team.', tags: ['LinkedIn', 'Careers Page'] },
                { title: 'AUM Milestone', text: 'Titan crossed $1B in Assets Under Management, triggering new reporting.', tags: ['SEC Filing'] }
            ]
        },
        'lead-jennifer': {
            name: 'Jennifer Walsh',
            role: 'VP Compliance & Risk · Altruist',
            img: 'assets/images/avatar_jennifer.png',
            linkedin: '#', phone: '#', email: '#',
            signals: [
                { title: 'Active Evaluation', text: 'Jennifer is evaluating risk management software for the Series D expansion.', tags: ['Social Post'] },
                { title: 'Expansion Signal', text: 'Altruist just announced a new broker-dealer entity registration.', tags: ['FINRA'] }
            ]
        },
        'lead-david': {
            name: 'David Park',
            role: 'Director of Operations · Farther',
            img: 'assets/images/avatar_david.png',
            linkedin: '#', phone: '#', email: '#',
            signals: [
                { title: 'Founding Role', text: 'Building the compliance function from scratch as the first operations hire.', tags: ['LinkedIn'] }
            ]
        }
    };

    leadCards.forEach(card => {
        card.addEventListener('click', () => {
            const data = leadData[card.id];
            if (!data) return;

            // Fill Panel
            dImg.src = data.img;
            dName.textContent = data.name;
            dRole.textContent = data.role;

            // Contacts
            dContact.innerHTML = `
                <a href="${data.linkedin}" class="dm-contact-link" title="LinkedIn">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
                <a href="${data.email}" class="dm-contact-link" title="Email">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                </a>
                <a href="${data.phone}" class="dm-contact-link" title="Phone">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </a>
            `;

            dSignals.innerHTML = data.signals.map(sig => `
                <div class="ms-item">
                    <div class="ms-title">${sig.title}</div>
                    <div class="ms-text">${sig.text}</div>
                    <div class="ms-tags">
                        ${sig.tags.map(tag => `<span class="ms-tag">${tag}</span>`).join('')}
                    </div>
                </div>
            `).join('');

            // Show Panel
            detailsPanel.classList.add('active');
        });
    });

    closeBtn.addEventListener('click', () => {
        detailsPanel.classList.remove('active');
    });

    // Social Button Feedback
    document.querySelectorAll('.btn-social').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const platform = btn.textContent.trim().includes('Google') ? 'Google' : 'Outlook';
            alert(`${platform} login is currently in demo mode.`);
        });
    });
}

