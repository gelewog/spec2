import { NextRequest } from 'next/server';
import { users } from '@/app/mockData'; // Temporary mock - will be replaced with real DB calls

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const status = searchParams.get('status');
  const query = searchParams.get('query');

  // Filter users based on parameters
  let filteredUsers = [...users];
  
  if (role) {
    filteredUsers = filteredUsers.filter(user => user.role.toLowerCase() === role.toLowerCase());
  }
  
  if (status) {
    filteredUsers = filteredUsers.filter(user => user.status.toLowerCase() === status.toLowerCase());
  }
  
  if (query) {
    const searchLower = query.toLowerCase();
    filteredUsers = filteredUsers.filter(user => 
      user.name.toLowerCase().includes(searchLower) || 
      user.email.toLowerCase().includes(searchLower) ||
      user.username.toLowerCase().includes(searchLower)
    );
  }

  return new Response(JSON.stringify(filteredUsers), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  
  // Validate required fields
  if (!data.name || !data.email || !data.username) {
    return new Response(
      JSON.stringify({ error: 'Missing required fields' }),
      { status: 400 }
    );
  }

  // In real implementation, this would be a database call
  const newUser = {
    id: Date.now(),
    avatar: data.avatar || '/placeholder.svg',
    name: data.name,
    email: data.email,
    username: data.username,
    password: data.password, // In real app, this would be hashed
    role: data.role || 'Viewer',
    bio: data.bio || '',
    social: {
      twitter: data.twitter || '',
      linkedin: data.linkedin || '',
      website: data.website || ''
    },
    status: data.status || 'Active',
    twoFactor: data.twoFactor || false,
    permissions: data.permissions || ['view']
  };

  // Return success response
  return new Response(
    JSON.stringify({ success: true, user: newUser }),
    { status: 201 }
  );
}
