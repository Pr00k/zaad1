ALTER POLICY "own profile select" ON public.profiles USING ((select auth.uid()) = id);
ALTER POLICY "own profile insert" ON public.profiles WITH CHECK ((select auth.uid()) = id);
ALTER POLICY "own profile update" ON public.profiles USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
ALTER POLICY "Read own financial state" ON public.financial_states USING ((select auth.uid()) = user_id);
ALTER POLICY "Insert own financial state" ON public.financial_states WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Update own financial state" ON public.financial_states USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);