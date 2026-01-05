import db from './database.js';

const verify = () => {
    // Check "Converging" problems
    const problems = db.prepare(`
        SELECT p.title, p.order_index, pat.name as pattern_name
        FROM problems p
        JOIN patterns pat ON p.pattern_id = pat.id
        WHERE pat.name LIKE 'Converging'
        ORDER BY p.order_index ASC
    `).all();

    console.log('--- Converging Order ---');
    problems.forEach(p => console.log(`${p.order_index}: ${p.title}`));

    // Check "Variable Size" problems
    const sliding = db.prepare(`
        SELECT p.title, p.order_index, pat.name as pattern_name
        FROM problems p
        JOIN patterns pat ON p.pattern_id = pat.id
        WHERE pat.name LIKE 'Variable Size'
        ORDER BY p.order_index ASC
    `).all();

    console.log('\n--- Variable Size Order ---');
    sliding.forEach(p => console.log(`${p.order_index}: ${p.title}`));
};

verify();
