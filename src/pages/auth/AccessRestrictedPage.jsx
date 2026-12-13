import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { usePortal } from '../../context/PortalContext';

export function AccessRestrictedPage() {
  const { currentUser, defaultRoute } = usePortal();
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <div className="max-w-lg mx-auto py-12">
        <Card className="text-center p-8">
          <div className="w-14 h-14 rounded-2xl bg-[#FCEBED] text-[#B8224A] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <Badge tone="red">Access Restricted</Badge>
          <h1 className="mt-3 text-[22px] font-bold text-[#17172B]">
            This module is not enabled for {currentUser.rolePill}
          </h1>
          <p className="mt-2 text-[13.5px] text-[#646778] leading-relaxed">
            You are currently signed in as <strong>{currentUser.name}</strong> ({currentUser.roleLabel}). Administrative modules like Training Master, Learning Needs, Readiness, and Budget editing are restricted to authorized roles.
          </p>
          <div className="mt-6 flex justify-center">
            <Button variant="primary" onClick={() => navigate(defaultRoute)}>
              <ArrowLeft className="w-4 h-4" />
              Go to My Workspace
            </Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
}
