// A job is one subject a teacher has in one class. It comes from the route "teaching".

export const jobKey = ({ class_id, subject_id }) => `${class_id}/${subject_id}`;

export const jobName = (job) => `${job.class.name} ${job.subject.name}`;

export const classesOf = (jobs) =>
  [...new Map(jobs.map((job) => [job.class_id, job.class.name]))].map(([id, name]) => ({ id, name }));

export const JobOptions = ({ jobs }) =>
  jobs.map((job) => (
    <option key={jobKey(job)} value={jobKey(job)}>
      {jobName(job)}
    </option>
  ));
