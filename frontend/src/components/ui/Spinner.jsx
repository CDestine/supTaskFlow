const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: '16px', md: '32px', lg: '48px' };

  return (
    <div
      className="spinner"
      style={{ width: sizes[size], height: sizes[size] }}
    />
  );
};

export default Spinner;
