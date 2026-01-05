import axios from 'axios';

async function fetchContent() {
    const query = `
    query getQuestionContent($titleSlug: String!) {
      question(titleSlug: $titleSlug) {
        content
        mysqlSchemas
      }
    }
  `;

    try {
        const response = await axios.post('https://leetcode.com/graphql', {
            query,
            variables: { titleSlug: 'two-sum' }
        });
        console.log('Content exists:', !!response.data.data.question.content);
        console.log('Sample:', response.data.data.question.content.slice(0, 100));
    } catch (err) {
        console.error('Error:', err.message);
    }
}

fetchContent();
