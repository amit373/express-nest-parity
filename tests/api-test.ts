import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function testAPIs() {
  console.log('Testing APIs...\n');

  // Test 1: Health check (should be public)
  try {
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check:', healthResponse.status, healthResponse.data);
  } catch (error: any) {
    console.log('❌ Health check failed:', error.response?.data || error.message);
  }

  // Test 2: Register a user
  let userToken = null;
  try {
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'testuser@example.com',
      password: 'testpassword123',
      firstName: 'Test',
      lastName: 'User',
    });
    console.log('✅ User registration:', registerResponse.status, registerResponse.data);
  } catch (error: any) {
    console.log('❌ User registration failed:', error.response?.data || error.message);
  }

  // Test 3: Login user
  try {
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'testuser@example.com',
      password: 'testpassword123',
    });
    const loginData = loginResponse.data as any;
    userToken = loginData.data?.accessToken;
    console.log('✅ User login:', loginResponse.status);
    console.log('   Token received');
  } catch (error: any) {
    console.log('❌ User login failed:', error.response?.data || error.message);
  }

  // Test 4: Login with seeded admin user
  let adminToken = null;
  try {
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'admin123',
    });
    const loginData = loginResponse.data as any;
    adminToken = loginData.data?.accessToken;
    console.log('✅ Admin login:', loginResponse.status);
    console.log('   Admin token received');
  } catch (error: any) {
    console.log('❌ Admin login failed:', error.response?.data || error.message);
  }

  // Test 5: Get user profile (requires auth)
  if (userToken) {
    try {
      const profileResponse = await axios.get(`${BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      });
      console.log('✅ Get user profile:', profileResponse.status, profileResponse.data);
    } catch (error: any) {
      console.log('❌ Get user profile failed:', error.response?.data || error.message);
    }
  }

  // Test 6: Get students (requires auth and permissions)
  if (adminToken) {
    try {
      const studentsResponse = await axios.get(`${BASE_URL}/students`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const studentsData = studentsResponse.data as any;
      console.log(
        '✅ Get students:',
        studentsResponse.status,
        `(${studentsData?.length || 'unknown'} students)`
      );
    } catch (error: any) {
      console.log('❌ Get students failed:', error.response?.data || error.message);
    }
  }

  // Test 7: Get courses (requires auth and permissions)
  if (adminToken) {
    try {
      const coursesResponse = await axios.get(`${BASE_URL}/courses`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const coursesData = coursesResponse.data as any;
      console.log(
        '✅ Get courses:',
        coursesResponse.status,
        `(${coursesData?.length || 'unknown'} courses)`
      );
    } catch (error: any) {
      console.log('❌ Get courses failed:', error.response?.data || error.message);
    }
  }

  // Test 8: Try to access students without auth (should fail)
  try {
    const noAuthResponse = await axios.get(`${BASE_URL}/students`);
    console.log('❌ Get students without auth (should have failed):', noAuthResponse.status);
  } catch (error: any) {
    console.log('✅ Get students without auth correctly failed:', error.response?.status);
  }

  console.log('\nAPI testing completed!');
}

// Run the tests
testAPIs().catch(error => {
  console.error('Error during API testing:', error.message);
});
