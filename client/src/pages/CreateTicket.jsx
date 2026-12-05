import { useNavigate } from 'react-router-dom';
import { createTicket } from '../api/tickets';
import { useToast } from '../context/ToastContext';
import PageLayout from '../components/PageLayout';
import TicketForm from '../components/TicketForm';

export default function CreateTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  async function submit(values) {
    const { data } = await createTicket(values);
    toast('Your support ticket has been created.');
    navigate(`/tickets/${data.data.ticket._id}`, { replace: true });
  }
  return (
    <PageLayout>
      <TicketForm
        heading="Tell us what you need."
        subtitle="Share a few details and the support team will take it from here."
        onSubmit={submit}
        submitLabel="Send request"
      />
    </PageLayout>
  );
}
