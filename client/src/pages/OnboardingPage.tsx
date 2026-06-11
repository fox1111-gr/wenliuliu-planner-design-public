// 首次登录引导页（暂时重定向到首页）
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/"); }, [navigate]);
  return null;
}
