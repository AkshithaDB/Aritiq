import React, { Component } from 'react';

class ReadingStats extends Component {
  constructor(props) {
    super(props);
    this.state = {
      secondsSpent: 0,
      startTime: new Date()
    };
    this.timer = null;
  }

  // Lifecycle Method: Runs when the component is first added to the DOM
  componentDidMount() {
    console.log('ReadingStats component mounted. Starting timer...');
    this.timer = setInterval(() => {
      this.setState(prevState => ({
        secondsSpent: prevState.secondsSpent + 1
      }));
    }, 1000);
  }

  // Lifecycle Method: Runs when props or state change
  componentDidUpdate(prevProps) {
    if (prevProps.articleId !== this.props.articleId) {
      console.log('Article changed! Resetting timer...');
      this.setState({
        secondsSpent: 0,
        startTime: new Date()
      });
    }
  }

  // Lifecycle Method: Runs just before the component is removed from the DOM
  componentWillUnmount() {
    console.log('ReadingStats component will unmount. Clearing timer...');
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  render() {
    const { secondsSpent } = this.state;

    return (
      <div className="reading-stats-badge" style={{
        marginTop: '10px',
        padding: '8px 12px',
        backgroundColor: '#f0f2f5',
        borderRadius: '20px',
        fontSize: '0.85rem',
        color: '#555',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        border: '1px solid #ddd'
      }}>
        <span role="img" aria-label="clock">⏱️</span>
        Time spent reading: <strong>{this.formatTime(secondsSpent)}</strong>
      </div>
    );
  }
}

export default ReadingStats;
