'use client';
import {useParams} from 'next/navigation';
import CampaignWizard from './CampaignWizard';
export default function CampaignEditor(){const {id}=useParams();return <CampaignWizard key={id} campaignId={id}/>;}
