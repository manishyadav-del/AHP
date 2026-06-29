async function check() {
  try {
    const res = await fetch('http://localhost:3001/');
    const html = await res.text();
    console.log('HTML Length:', html.length);
    console.log('Contains HOME:', html.includes('HOME'));
    console.log('Contains PUBLICATIONS:', html.includes('PUBLICATIONS'));
    console.log('Contains Web Development:', html.includes('Web Development'));
    console.log('Contains SEO:', html.includes('SEO'));
  } catch (error) {
    console.error('Error fetching home page:', error);
  }
}
check();
