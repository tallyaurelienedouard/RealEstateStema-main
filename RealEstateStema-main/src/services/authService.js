// Database calls for accounts.
import { supabase } from '../lib/supabase';

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

// A trigger creates the row in "profiles" with full_name and role
export async function signUp(fullName, email, password, role) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { full_name: fullName.trim(), role } },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

// Short error messages for the user
export function friendlyAuthError(error) {
  const message = error?.message ?? '';
  if (message.includes('Invalid login credentials')) return 'Wrong email or password.';
  if (message.includes('Email not confirmed')) return 'Please confirm your email address first.';
  if (message.includes('already registered')) return 'An account already exists with this email.';
  if (message.toLowerCase().includes('password')) return message;
  if (message.toLowerCase().includes('network')) return 'No connection to the server. Check your internet.';
  return message || 'Something went wrong. Please try again.';
}
